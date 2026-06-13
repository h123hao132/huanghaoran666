declare global {
  interface Window {
    loadPyodide?: any;
  }
}

export type LoadProgress = {
  stage: 'idle' | 'pyodide' | 'packages' | 'datasets' | 'ready' | 'error';
  message: string;
  percent: number;
};

export type ExecResult = {
  success: boolean;
  logs: string[];
  errors: string[];
  dataframes: { name: string; columns: string[]; rows: (string | number)[][] }[];
  images: string[];
  textResults: string[];
  duration: number;
  timedOut: boolean;
};

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/';
const TIMEOUT_MS = 15000;

type PyodideInstance = any;

let initPromise: Promise<PyodideInstance> | null = null;
let loadedInstance: PyodideInstance | null = null;
let status: LoadProgress = { stage: 'idle', message: '等待初始化', percent: 0 };
const listeners = new Set<(p: LoadProgress) => void>();

function notify(p: LoadProgress) {
  status = p;
  listeners.forEach((l) => l(p));
}

export function getStatus(): LoadProgress {
  return status;
}

export function subscribe(listener: (p: LoadProgress) => void): () => void {
  listeners.add(listener);
  listener(status);
  return () => listeners.delete(listener);
}

async function setupStdIo(pyodide: PyodideInstance, stdoutBuf: string[], stderrBuf: string[]) {
  pyodide.setStdout({
    batched: (msg: string) => {
      stdoutBuf.push(msg);
    },
  });
  pyodide.setStderr({
    batched: (msg: string) => {
      stderrBuf.push(msg);
    },
  });
}

async function injectDatasets(pyodide: PyodideInstance) {
  const fs = pyodide.FS;
  try {
    fs.mkdir('/dataset');
  } catch {}
  // 使用 datasets.ts 中的静态 CSV 数据
  const { DATASETS } = await import('./datasets');
  for (const [name, content] of Object.entries(DATASETS)) {
    fs.writeFile('/dataset/' + name, content);
  }
}

async function initInternal(): Promise<PyodideInstance> {
  if (loadedInstance) return loadedInstance;
  try {
    notify({ stage: 'pyodide', message: '正在加载 Pyodide 运行环境...', percent: 5 });
    // 动态从 CDN 加载 loadPyodide 脚本
    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = PYODIDE_INDEX_URL + 'pyodide.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('加载 Pyodide 脚本失败'));
        document.head.appendChild(script);
      });
    }
    const loadPyodide = window.loadPyodide;
    if (!loadPyodide) throw new Error('未找到 loadPyodide');
    const pyodide = await loadPyodide({
      indexURL: PYODIDE_INDEX_URL,
      stdout: () => {},
      stderr: () => {},
    });
    notify({ stage: 'packages', message: '正在预加载 pandas、numpy、matplotlib、micropip...', percent: 40 });
    await pyodide.loadPackage(['pandas', 'numpy', 'matplotlib', 'micropip']);
    notify({ stage: 'packages', message: '正在配置 Python 运行环境...', percent: 75 });

    // 运行基础配置脚本
    const setupCode = `
import sys, io, base64
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('AGG')
import matplotlib.pyplot as plt

def _capture_plot():
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', dpi=100)
    plt.close('all')
    return base64.b64encode(buf.getvalue()).decode('ascii')

def _describe_df(df):
    try:
        data = df.fillna('').head(50).to_dict(orient='split')
        return {'columns': list(data.get('columns', [])), 'rows': [list(r) for r in data.get('data', [])]}
    except Exception:
        return None
`;
    await pyodide.runPythonAsync(setupCode);

    notify({ stage: 'datasets', message: '正在注入内置数据集...', percent: 90 });
    await injectDatasets(pyodide);

    loadedInstance = pyodide;
    notify({ stage: 'ready', message: '环境准备就绪，可以运行代码了', percent: 100 });
    return pyodide;
  } catch (e: any) {
    notify({ stage: 'error', message: '加载失败：' + (e?.message ?? String(e)), percent: 100 });
    throw e;
  }
}

export function initPyodide(): Promise<PyodideInstance> {
  if (!initPromise) {
    initPromise = initInternal();
  }
  return initPromise;
}

export function isReady(): boolean {
  return !!loadedInstance;
}

export function translateError(err: string): string {
  if (!err) return err;
  const lower = err.toLowerCase();
  let cn = '';
  if (lower.includes('modulenotfounderror') || lower.includes("no module named")) {
    cn += '[模块缺失错误] 代码中尝试 import 了未安装的库，本环境已预装 pandas / numpy / matplotlib 。 ';
  }
  if (lower.includes('syntaxerror')) {
    cn += '[语法错误] Python 语法不正确，通常是缩进、冒号或括号不匹配。 ';
  }
  if (lower.includes('nameerror')) {
    cn += '[命名错误] 使用了未定义的变量或函数，请检查拼写或是否缺少赋值。 ';
  }
  if (lower.includes('keyerror')) {
    cn += '[索引错误] 访问了不存在的列名或键。 ';
  }
  if (lower.includes('valueerror')) {
    cn += '[数值错误] 数据类型或形状不匹配操作要求。 ';
  }
  if (lower.includes('typeerror')) {
    cn += '[类型错误] 函数参数类型不正确。 ';
  }
  if (lower.includes('indexerror')) {
    cn += '[下标错误] 越界访问，索引超出范围。 ';
  }
  if (lower.includes('filenotfounderror')) {
    cn += '[文件未找到] 请使用 /dataset/xxx.csv 读取内置数据集。 ';
  }
  return cn + '\n原始错误：\n' + err;
}

export async function runPython(code: string, options?: { timeout?: number }): Promise<ExecResult> {
  const pyodide = await initPyodide();
  const timeout = options?.timeout ?? TIMEOUT_MS;
  const start = performance.now();
  const stdout: string[] = [];
  const stderr: string[] = [];
  const result: ExecResult = {
    success: true,
    logs: [],
    errors: [],
    dataframes: [],
    images: [],
    textResults: [],
    duration: 0,
    timedOut: false,
  };

  await setupStdIo(pyodide, stdout, stderr);

  // 清理上次输出
  await pyodide.runPythonAsync(`
import matplotlib.pyplot as plt
plt.close('all')
`);

  // 包装：最后一行表达式；将 DataFrame 对象输出为 JSON；保存 matplotlib 图像
  // 通过 pyodide.globals.set() 直接注入代码字符串，避免任何引号/转义冲突
  const wrapper = `
import sys, traceback, json
_user_last_expr_ = None
_user_dfs_ = []
_user_imgs_ = []
_user_texts_ = []

_exec_code_ = __user_code_value__
try:
    exec(_exec_code_, globals())
    # 收集顶层定义的 DataFrame / Series 等
    for _k, _v in list(globals().items()):
        if _k.startswith('_'):
            continue
        try:
            import pandas as pd
            if isinstance(_v, (pd.DataFrame, pd.Series)):
                info = _describe_df(pd.DataFrame(_v))
                if info:
                    _user_dfs_.append((_k, info))
        except Exception:
            pass
except Exception:
    _user_texts_.append(('error', traceback.format_exc()))

# 收集 matplotlib 图像
try:
    import matplotlib.pyplot as plt
    for _fig_num in plt.get_fignums():
        plt.figure(_fig_num)
        _user_imgs_.append(_capture_plot())
except Exception:
    pass

_result_ = json.dumps({
    'dataframes': _user_dfs_,
    'images': _user_imgs_,
    'texts': _user_texts_,
}, ensure_ascii=False, default=str)
`;

  // 使用 runPythonAsync + 超时
  const timeoutPromise = new Promise<null>((_, reject) =>
    setTimeout(() => reject(new Error('__TIMEOUT__')), timeout),
  );

  // ✅ 关键修复：用 globals.set() 直接把 JS 字符串注入 Python，绕过所有引号/转义问题
  pyodide.globals.set('__user_code_value__', code);

  try {
    const pyPromise = pyodide.runPythonAsync(wrapper);
    const jsonStr = await Promise.race([pyPromise, timeoutPromise]);
    const parsed = JSON.parse(jsonStr || '{}');
    result.dataframes = (parsed.dataframes || []).map((item: any) => ({
      name: item[0],
      columns: item[1].columns,
      rows: item[1].rows,
    }));
    result.images = parsed.images || [];
    for (const t of parsed.texts || []) {
      if (t[0] === 'error') {
        result.errors.push(t[1]);
      } else {
        result.textResults.push(String(t[1]));
      }
    }
    result.success = result.errors.length === 0;
  } catch (e: any) {
    if (e?.message === '__TIMEOUT__') {
      result.success = false;
      result.timedOut = true;
      result.errors.push('代码执行已超过 ' + (timeout / 1000).toFixed(0) + ' 秒，已强制终止，请检查是否存在死循环。');
      try {
        pyodide.setInterruptBuffer(new Int8Array(new ArrayBuffer(1)));
      } catch {}
    } else {
      result.success = false;
      result.errors.push(e?.message || String(e));
    }
  }

  result.logs = stdout;
  if (stderr.length > 0) {
    for (const s of stderr) {
      if (s.trim() && !s.includes('DeprecationWarning') && !s.includes('UserWarning')) {
        result.errors.push(s);
      }
    }
  }
  // 翻译
  result.errors = result.errors.map(translateError);
  result.duration = Math.round(performance.now() - start);
  return result;
}

export const PYODIDE_CONFIG = { indexURL: PYODIDE_INDEX_URL, version: '0.29.3', timeout: TIMEOUT_MS };
