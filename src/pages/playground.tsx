import React, { useEffect, useState } from 'react';
import { CodeEditor } from '../lib/code-editor';
import { execCode } from '../lib/pyodide-hook';
import { usePyodideProgress } from '../lib/pyodide-hook';
import { ResultPanel } from '../lib/result-panel';
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, Tabs } from '../lib/ui';
import type { ExecResult } from '../lib/pyodide';
import { useTheme } from '../lib/theme-context';
import { saveDraft, getDraft } from '../lib/storage';

type Tab = { id: string; name: string; code: string };
const defaultTpl = {
  pandas: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
print("销售数据总金额：", df['金额'].sum())
print(df.head())
`,
  group: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
by_prod = df.groupby('产品')['金额'].sum().sort_values(ascending=False)
print("各产品总金额：")
print(by_prod)
`,
  plot: `import pandas as pd
import matplotlib.pyplot as plt
plt.rcParams['font.sans-serif'] = ['DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False

df = pd.read_csv('/dataset/sales.csv')
by = df.groupby('产品')['销量'].sum()
fig, ax = plt.subplots(figsize=(7, 4))
by.plot(kind='bar', ax=ax, color='#165DFF')
ax.set_title('各产品销量汇总')
ax.set_ylabel('销量')
plt.tight_layout()
`,
  blank: '# 你可以在这里自由编写 Pandas 代码\n# 内置数据集路径：/dataset/sales.csv, /dataset/users.csv 等\nimport pandas as pd\nprint("Hello Pandas!")\n',
};

const INITIAL_TABS: Tab[] = [
  { id: 't1', name: '示例 1 - 读取数据', code: defaultTpl.pandas },
  { id: 't2', name: '示例 2 - 分组聚合', code: defaultTpl.group },
  { id: 't3', name: '示例 3 - 绘图', code: defaultTpl.plot },
  { id: 't4', name: '自由编辑', code: defaultTpl.blank },
];

export default function Playground() {
  const { theme } = useTheme();
  const progress = usePyodideProgress();
  const pyReady = progress.stage === 'ready';
  const [activeTab, setActiveTab] = useState<string>('t1');
  const [tabNames, setTabNames] = useState<Tab[]>(INITIAL_TABS);
  const [tabMap, setTabMap] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const t of INITIAL_TABS) m[t.id] = t.code;
    return m;
  });
  const [result, setResult] = useState<ExecResult | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    (async () => {
      const d = await getDraft('playground-all');
      if (d) {
        try {
          const parsed = JSON.parse(d);
          if (parsed && typeof parsed === 'object') {
            setTabMap((prev) => ({ ...prev, ...parsed }));
          }
        } catch {}
      }
    })();
  }, []);

  const onRun = async () => {
    if (!pyReady) return;
    setRunning(true);
    setResult(null);
    try {
      const r = await execCode(tabMap[activeTab]);
      setResult(r);
    } catch (e: any) {
      setResult({
        success: false,
        logs: [],
        errors: ['执行失败：' + (e?.message || String(e))],
        dataframes: [],
        images: [],
        textResults: [],
        duration: 0,
        timedOut: false,
      });
    } finally {
      setRunning(false);
      saveDraft('playground-all', JSON.stringify(tabMap));
    }
  };

  const addTab = () => {
    const id = 'tab-' + Date.now();
    const name = `标签${tabNames.length + 1}`;
    setTabMap((prev) => ({ ...prev, [id]: '# 新建代码块\nimport pandas as pd\n' }));
    setTabNames((prev) => [...prev, { id, name, code: '' }]);
    setActiveTab(id);
  };

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h1 className="text-2xl sm:text-3xl font-bold">🧪 代码编辑器</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          浏览器内运行完整 Python + Pandas + NumPy + Matplotlib；代码草稿在浏览器本地自动保存，离线可继续使用。
        </p>
      </section>

      {!pyReady && (
        <Alert variant="warning">
          Pyodide 运行环境加载中：{progress.message} · 首次进入需要下载约 10MB + 的运行时，之后会缓存到本地，离线也能使用。
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              value={activeTab}
              onChange={setActiveTab}
              tabs={tabNames.map((t) => ({ value: t.id, label: t.name }))}
            />
            <div className="ml-auto flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setTabMap((prev) => ({ ...prev, [activeTab]: '' }))}>清空</Button>
              <Button size="sm" variant="outline" onClick={() => saveDraft('playground-all', JSON.stringify(tabMap))}>保存草稿</Button>
              <Button size="sm" variant="primary" disabled={!pyReady || running} onClick={onRun}>
                {running ? '运行中...' : '▶ 运行代码'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <CodeEditor
            value={tabMap[activeTab] || ''}
            onChange={(v) => setTabMap((prev) => ({ ...prev, [activeTab]: v }))}
            minHeight={320}
            theme={theme === 'dark' ? 'dark' : 'light'}
            placeholder="编写 Python 代码，可直接 import pandas as pd，并使用 /dataset/xxx.csv 读取内置数据集"
          />
          <ResultPanel result={result} running={running} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">💡 使用提示</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>• 运行环境已内置 <code className="bg-muted px-1 rounded">pandas</code>、<code className="bg-muted px-1 rounded">numpy</code>、<code className="bg-muted px-1 rounded">matplotlib</code>，无需 <code className="bg-muted px-1 rounded">pip install</code>。</p>
          <p>• 所有内置数据集均可直接读取：<code className="bg-muted px-1 rounded">pd.read_csv("/dataset/sales.csv")</code>。</p>
          <p>• 单个代码块设置了 15 秒超时保护，避免死循环卡死页面。</p>
          <p>• 在课程学习页的示例代码，会自动填充到对应课程的代码区；这里的 Playground 不影响课程进度。</p>
        </CardContent>
      </Card>
    </div>
  );
}
