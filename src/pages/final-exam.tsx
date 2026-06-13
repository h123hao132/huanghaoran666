import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS, totalLessons } from '../lib/curriculum';
import { getLessonProgress } from '../lib/storage';
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle } from '../lib/ui';

// 综合测试：20 道客观题 + 5 道代码题
const OBJ_QUESTIONS = [
  { q: 'Pandas 中处理一维带标签数据的核心类是？', options: ['DataFrame', 'Series', 'ndarray', 'List'], answer: 1 },
  { q: '读取 CSV 文件的函数是？', options: ['pd.load_csv', 'pd.read_csv', 'pd.open_csv', 'pd.csv'], answer: 1 },
  { q: '筛选列 df["col"] 等效于？', options: ['df.col', 'df->col', 'df.col()', 'df(col)'], answer: 0 },
  { q: '下列哪个函数用于查看表的行数与列数？', options: ['df.shape', 'df.size', 'df.info', 'df.dtypes'], answer: 0 },
  { q: '计算列的平均值使用？', options: ['df.mean()', 'df.average()', 'df.sum()/len', 'df.median()'], answer: 0 },
  { q: '按列排序使用？', options: ['df.sort_index()', 'df.sort_values(col)', 'df.order_by(col)', 'df.sort(col)'], answer: 1 },
  { q: '要只选取 "地区" 列等于 "华东" 的行使用？', options: ['df[df.地区=="华东"]', 'df.地区=="华东"', 'df.query("华东")', 'df[地区=="华东"]'], answer: 0 },
  { q: '分组聚合统计使用？', options: ['df.groupby()', 'df.group()', 'df.aggregate()', 'df.cluster()'], answer: 0 },
  { q: '删除含有缺失值的行使用？', options: ['df.dropna()', 'df.fillna()', 'df.drop()', 'df.clean()'], answer: 0 },
  { q: '用 0 填充缺失值使用？', options: ['df.fillna(0)', 'df.replace(NaN, 0)', 'df.dropna(0)', 'df.zero()'], answer: 0 },
  { q: '两张表横向按 key 合并使用？', options: ['pd.concat', 'df.merge', 'pd.join_all', 'df.combine'], answer: 1 },
  { q: '纵向拼接两张列名相同的表使用？', options: ['pd.concat([a, b])', 'a.merge(b)', 'a + b', 'pd.stack([a,b])'], answer: 0 },
  { q: '获取每列数据类型使用？', options: ['df.dtypes', 'df.types', 'df.columns', 'df.info()'], answer: 0 },
  { q: "把列 'a' 的数据类型改成 float 使用？", options: ['df["a"].astype(float)', 'df["a"].to(float)', 'df["a"].float()', 'to_float(df["a"])'], answer: 0 },
  { q: '行索引重置使用？', options: ['df.reset_index()', 'df.index_reset()', 'df.reindex()', 'df.reset()'], answer: 0 },
  { q: '统计每列非空数量使用？', options: ['df.count()', 'df.size()', 'df.sum()', 'df.non_null()'], answer: 0 },
  { q: '交叉表使用？', options: ['pd.crosstab()', 'pd.pivot_table()', 'pd.table()', 'pd.cross()'], answer: 0 },
  { q: '透视表使用？', options: ['pd.pivot_table()', 'pd.crosstab()', 'pd.group_table()', 'pd.pivot_chart()'], answer: 0 },
  { q: '箱线图中识别异常值常用的距离是？', options: ['1 倍 IQR', '1.5 倍 IQR', '2 倍标准差', '3 倍均值'], answer: 1 },
  { q: '判断语句 df[(df.x > 5) & (df.y < 10)] 中 & 不能换成 and，因为？', options: ['and 优先级低', 'Pandas 要求按元素运算使用按位运算符，and 会报错', 'and 更快', '语法上 & 等价 and'], answer: 1 },
];

const CODE_TASKS = [
  { title: '读取 /dataset/sales.csv 并打印前 3 行', starter: 'import pandas as pd\n', expected: ['产品'], score: 10 },
  { title: '对 /dataset/sales.csv 按 "地区" 分组汇总 "金额" 的 sum', starter: 'import pandas as pd\n', expected: ['华东', '金额'], score: 10 },
  { title: '对 /dataset/users.csv 筛选 "会员等级" 为 "金牌" 的用户并打印行数', starter: 'import pandas as pd\n', expected: ['金牌'], score: 10 },
  { title: '对 /dataset/products.csv 新增 "毛利率"= (售价-进价)/售价，保留 3 位小数，打印前 5 行', starter: 'import pandas as pd\n', expected: ['毛利率'], score: 10 },
  { title: '对 /dataset/revenue.csv 按 "部门" 取 "营业收入" 的均值并打印', starter: 'import pandas as pd\n', expected: ['电商', '部门', '营业收入'], score: 10 },
];

// 简单的代码执行函数，复用 pyodide
import { usePyodideProgress, execCode } from '../lib/pyodide-hook';

export default function FinalExam() {
  const p2 = usePyodideProgress();
  const pyReady = p2.stage === 'ready';
  const completed = useMemo(
    () => PROJECTS.reduce((acc, p) => acc + p.lessons.filter((l) => getLessonProgress(l.id).status === 'completed').length, 0),
    [],
  );
  const total = totalLessons();
  const unlocked = completed >= Math.ceil(total * 0.6); // 60% 小节打卡才解锁
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>(() => OBJ_QUESTIONS.map(() => null));
  const [codeText, setCodeText] = useState<string[]>(() => CODE_TASKS.map((c) => c.starter));
  const [codeResults, setCodeResults] = useState<any[]>(() => CODE_TASKS.map(() => null));
  const [codeScores, setCodeScores] = useState<number[]>(() => CODE_TASKS.map(() => 0));
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [totalPts, setTotalPts] = useState(0);
  const [startTs, setStartTs] = useState<number>(0);
  const [now, setNow] = useState<number>(Date.now());
  const MAX_SECONDS = 90 * 60;

  useEffect(() => {
    if (!started || submitted) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [started, submitted]);

  const usedSeconds = Math.min(MAX_SECONDS, Math.round((now - startTs) / 1000));
  const remaining = Math.max(0, MAX_SECONDS - usedSeconds);
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  useEffect(() => {
    if (started && remaining === 0 && !submitted) {
      alert('时间到，自动提交！');
      submitAll(true);
    }
  }, [remaining, started, submitted]);

  async function runCodeTask(i: number) {
    if (!pyReady) return alert('运行环境尚未就绪');
    setRunning(true);
    const r = await execCode(codeText[i] || CODE_TASKS[i].starter);
    const combined = [r.logs.join('\n'), ...(r.textResults || [])].join(' ');
    const expected = CODE_TASKS[i].expected;
    const sc = expected.every((w) => combined.includes(w)) ? CODE_TASKS[i].score : r.success ? Math.round(CODE_TASKS[i].score * 0.5) : 0;
    setCodeResults((prev) => {
      const c = prev.slice();
      c[i] = r;
      return c;
    });
    setCodeScores((prev) => {
      const c = prev.slice();
      c[i] = sc;
      return c;
    });
    setRunning(false);
  }

  async function runAllCode() {
    for (let i = 0; i < CODE_TASKS.length; i++) {
      await runCodeTask(i);
    }
  }

  function submitAll(auto: boolean = false) {
    let objScore = 0;
    OBJ_QUESTIONS.forEach((q, i) => {
      if (answers[i] === q.answer) objScore += 10;
    });
    const codeTotal = codeScores.reduce((a, b) => a + b, 0);
    const total2 = OBJ_QUESTIONS.length * 10 + CODE_TASKS.reduce((s, t) => s + t.score, 0);
    setScore(objScore + codeTotal);
    setTotalPts(total2);
    setSubmitted(true);
  }

  if (!unlocked) {
    return (
      <div className="flex flex-col gap-5">
        <section>
          <h1 className="text-2xl sm:text-3xl font-bold">🏆 结业综合测试</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            综合测试覆盖所有 12 个项目的核心知识点，全部 25 题在 90 分钟内完成；用于检测整体学习效果。
          </p>
        </section>
        <Alert variant="warning">
          ⚠️ 综合测试需要先完成至少 60% 小节的打卡（当前：{completed}/{total} 小节打卡）。返回 <Link to="/learn" className="text-brand">学习中心</Link> 继续学习吧～
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h1 className="text-2xl sm:text-3xl font-bold">🏆 结业综合测试</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          20 道客观题 + 5 道代码题 · 限时 90 分钟 · 已学习 {completed}/{total} 个小节
        </p>
      </section>

      {!started && (
        <Card>
          <CardHeader>
            <CardTitle>准备好了吗？</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">点击 "开始测试" 后将进入 90 分钟倒计时。请确保在此期间浏览器不会刷新/关闭，否则作答会丢失。</p>
            <Button variant="primary" onClick={() => {
              setStartTs(Date.now());
              setNow(Date.now());
              setStarted(true);
            }}>开始测试</Button>
          </CardContent>
        </Card>
      )}

      {started && (
        <>
          <Card className="border-brand/40 bg-brand/5">
            <CardContent className="flex flex-wrap items-center gap-4 py-4">
              <Badge color={remaining < 600 ? 'red' : 'blue'}>剩余 {mm}:{ss}</Badge>
              <span className="text-sm text-muted-foreground">
                已完成客观题 {answers.filter((a) => a !== null).length}/{OBJ_QUESTIONS.length} · 代码题已判分 {codeScores.filter((s) => s > 0).length}/{CODE_TASKS.length}
              </span>
              <div className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" onClick={runAllCode} disabled={!pyReady || running}>一键运行并判分所有代码题</Button>
                <Button size="sm" variant="primary" onClick={() => submitAll(false)}>提交并查看得分</Button>
              </div>
            </CardContent>
          </Card>

          {submitted && (
            <Alert variant={score / totalPts >= 0.6 ? 'success' : 'error'}>
              最终得分：<b>{score} / {totalPts}</b>（{Math.round((score / totalPts) * 100)}%）
              {score / totalPts >= 0.6 ? ' · 恭喜通过综合测试！' : ' · 未达到 60%，建议回顾课程后再挑战。'}
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">一、客观题（20 × 10 分）</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {OBJ_QUESTIONS.map((q, i) => {
                const selected = answers[i];
                const correct = selected === q.answer;
                return (
                  <div key={i} className="rounded-xl border border-border p-4">
                    <div className="flex items-start gap-2">
                      <Badge color={submitted ? (correct ? 'green' : 'red') : 'gray'}>{i + 1}</Badge>
                      <div className="flex-1 text-sm font-medium">{q.q}</div>
                    </div>
                    <div className="mt-3 pl-6 flex flex-col gap-1.5">
                      {q.options.map((opt, oi) => {
                        const isSelected = selected === oi;
                        const isAnswer = submitted && oi === q.answer;
                        return (
                          <label
                            key={oi}
                            className={
                              'flex items-start gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ' +
                              (isSelected ? 'border-brand bg-brand/10' : 'border-border hover:bg-muted/60') +
                              (isAnswer ? ' border-emerald-500 bg-emerald-500/10' : '')
                            }
                          >
                            <input
                              type="radio"
                              name={`fo-${i}`}
                              disabled={submitted}
                              checked={isSelected}
                              onChange={() => setAnswers((prev) => {
                                const next = prev.slice();
                                next[i] = oi;
                                return next;
                              })}
                              className="mt-1 accent-brand"
                            />
                            <span className="flex-1">{String.fromCharCode(65 + oi)}. {opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">二、代码实操题（5 × 10 分）</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {CODE_TASKS.map((t, i) => (
                <div key={i} className="rounded-xl border border-border p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge color={submitted ? (codeScores[i] >= t.score ? 'green' : 'red') : 'gray'}>代码 {i + 1}</Badge>
                    <span className="text-sm">{t.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">得分 {codeScores[i]}/{t.score}</span>
                  </div>
                  <textarea
                    value={codeText[i]}
                    onChange={(e) => setCodeText((prev) => { const next = prev.slice(); next[i] = e.target.value; return next; })}
                    rows={6}
                    disabled={submitted}
                    className="w-full rounded-lg border border-border bg-background p-3 text-sm font-mono"
                  />
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="primary" onClick={() => runCodeTask(i)} disabled={running || !pyReady}>运行并判分</Button>
                    {!pyReady && <span className="text-xs text-muted-foreground self-center">（Pyodide 正在加载）</span>}
                  </div>
                  {codeResults[i] && (
                    <div className="mt-3 text-xs bg-muted/40 rounded-lg p-3 whitespace-pre-wrap font-mono max-h-48 overflow-auto">
                      {codeResults[i].logs?.join('\n') || '（无输出）'}
                      {codeResults[i].errors?.length > 0 && '\n---错误---\n' + codeResults[i].errors.join('\n')}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-between items-center">
            <Link to="/learn"><Button variant="outline">← 返回学习中心</Button></Link>
            {!submitted ? (
              <Button variant="primary" onClick={() => submitAll(false)} disabled={running}>最终提交</Button>
            ) : (
              <Button variant="outline" onClick={() => {
                setAnswers(OBJ_QUESTIONS.map(() => null));
                setCodeText(CODE_TASKS.map((c) => c.starter));
                setCodeResults(CODE_TASKS.map(() => null));
                setCodeScores(CODE_TASKS.map(() => 0));
                setSubmitted(false);
                setScore(0);
                setTotalPts(0);
                setStartTs(Date.now());
                setNow(Date.now());
              }}>重新测试</Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
