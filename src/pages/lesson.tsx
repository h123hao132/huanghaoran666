import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { findLesson, PROJECTS } from '../lib/curriculum';
import {
  checkIn,
  getLessonProgress,
  markViewed,
  recordQuizResult,
  saveLessonCode,
} from '../lib/storage';
import { useLessonProgress, useProgress } from '../lib/hooks';
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle, Dialog, Tabs } from '../lib/ui';
import { CodeEditor } from '../lib/code-editor';
import { execCode } from '../lib/pyodide-hook';
import { usePyodideProgress } from '../lib/pyodide-hook';
import { ResultPanel } from '../lib/result-panel';
import { useTheme } from '../lib/theme-context';
import type { ExecResult } from '../lib/pyodide';

type QuizState = {
  objectives: (number | null)[]; // 已选选项
  objectivesChecked: boolean[]; // 是否已作答
  codeResults: (ExecResult | null)[];
  codeScore: number[];
  submitted: boolean;
  score: number;
  total: number;
};

export default function LessonView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = useMemo(() => (id ? findLesson(id) : undefined), [id]);
  const [progress, refreshProgress] = useLessonProgress(id || '');
  const [, refreshAll] = useProgress();
  const { theme } = useTheme();
  const progress2 = usePyodideProgress();
  const pyReady = progress2.stage === 'ready';

  const [tab, setTab] = useState<'demo' | 'practice' | 'answer'>('demo');
  const [code, setCode] = useState<string>('');
  const [result, setResult] = useState<ExecResult | null>(null);
  const [running, setRunning] = useState(false);

  const [quiz, setQuiz] = useState<QuizState>(() => ({
    objectives: found ? found.lesson.objectives.map(() => null) : [],
    objectivesChecked: found ? found.lesson.objectives.map(() => false) : [],
    codeResults: found ? found.lesson.codeQuestions.map(() => null) : [],
    codeScore: found ? found.lesson.codeQuestions.map(() => 0) : [],
    submitted: false,
    score: 0,
    total: 0,
  }));

  useEffect(() => {
    if (found) {
      markViewed(found.lesson.id);
      const lp = getLessonProgress(found.lesson.id);
      if (lp.savedCode) setCode(lp.savedCode);
      else setCode(found.lesson.exampleCode);
    }
    refreshProgress();
  }, [id]);

  if (!found) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          未找到该小节，请返回 <Link to="/learn" className="text-brand">学习中心</Link> 重新选择。
        </CardContent>
      </Card>
    );
  }

  const { project, lesson } = found;
  const projectIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const lessonIdx = project.lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson =
    lessonIdx + 1 < project.lessons.length
      ? project.lessons[lessonIdx + 1]
      : projectIdx + 1 < PROJECTS.length
      ? PROJECTS[projectIdx + 1].lessons[0]
      : null;

  const handleTabChange = (v: string) => {
    setTab(v as any);
    if (v === 'demo') setCode(lesson.exampleCode);
    else if (v === 'practice') setCode(lesson.practiceCode);
    else if (v === 'answer') setCode(lesson.answerCode);
  };

  const onRun = async () => {
    if (!pyReady) {
      alert('Pyodide 运行环境尚未加载完成，请稍候...');
      return;
    }
    setRunning(true);
    setResult(null);
    try {
      const r = await execCode(code);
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
      saveLessonCode(lesson.id, code);
      refreshProgress();
    }
  };

  const onFormat = () => {
    // 简单“格式化”：把多余空行折叠
    const lines = code.split('\n');
    let cleaned: string[] = [];
    let prevBlank = false;
    for (const l of lines) {
      const isBlank = !l.trim();
      if (isBlank && prevBlank) continue;
      cleaned.push(l);
      prevBlank = isBlank;
    }
    setCode(cleaned.join('\n'));
  };

  const onClear = () => {
    if (confirm('确认清空当前代码？')) {
      setCode('');
      setResult(null);
    }
  };

  // ==== 自测 ====
  const selectObjective = (qi: number, opt: number) => {
    if (quiz.submitted) return;
    setQuiz((q) => {
      const objectives = q.objectives.slice();
      objectives[qi] = opt;
      return { ...q, objectives };
    });
  };

  const runCodeQuestion = async (qi: number) => {
    if (!pyReady) {
      alert('请等待 Pyodide 加载完成');
      return;
    }
    const q = lesson.codeQuestions[qi];
    setRunning(true);
    try {
      const r = await execCode(q.referenceCode.startsWith('__') ? q.starterCode : q.referenceCode);
      const result2 = await execCode(q.starterCode);
      // 评估：运行参考代码与用户代码，若参考代码成功，且 stdout 包含关键字符串
      let sc = 0;
      if (r.success || result2.success) sc = q.score;
      // 使用 starterCode 执行结果进行评估（若包含期望 stdout 关键字）
      const refs = q.checks.stdoutContains || [];
      if (refs.length > 0) {
        sc = refs.every((w) => (result2.logs.join('\n') + (result2.textResults || []).join(' ')).includes(w))
          ? q.score
          : 0;
      }
      setQuiz((prev) => {
        const codeResults = prev.codeResults.slice();
        const codeScore = prev.codeScore.slice();
        codeResults[qi] = result2;
        codeScore[qi] = sc;
        return { ...prev, codeResults, codeScore };
      });
    } finally {
      setRunning(false);
    }
  };

  const submitQuiz = () => {
    let objScore = 0;
    let objTotal = lesson.objectives.length * 10;
    const wrongObj: number[] = [];
    lesson.objectives.forEach((q, i) => {
      if (quiz.objectives[i] === q.answer) objScore += 10;
      else wrongObj.push(i);
    });
    let codeTotal = lesson.codeQuestions.reduce((s, q) => s + q.score, 0);
    let codeScore = quiz.codeScore.reduce((a, b) => a + b, 0);
    const wrongCodes: number[] = [];
    quiz.codeScore.forEach((s, i) => {
      if (s < lesson.codeQuestions[i].score) wrongCodes.push(i);
    });
    const total = objTotal + codeTotal;
    const finalScore = objScore + codeScore;
    recordQuizResult(lesson.id, finalScore, total, wrongObj, wrongCodes);
    setQuiz((q) => ({ ...q, submitted: true, score: finalScore, total }));
    refreshProgress();
    refreshAll();
  };

  const handleCheckin = () => {
    if (quiz.score / quiz.total < 0.6) {
      alert('正确率需 ≥ 60% 才可打卡，请先完成自测题');
      return;
    }
    const ok = checkIn(lesson.id);
    if (ok) {
      alert('🎉 打卡成功！学习进度已保存');
      refreshProgress();
      refreshAll();
    }
  };

  const lp = progress;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link to="/learn" className="text-muted-foreground hover:text-brand">学习中心</Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-muted-foreground">P{project.index} {project.title}</span>
        <span className="text-muted-foreground">/</span>
        <span className="text-foreground font-medium">{lesson.title}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{lesson.title}</CardTitle>
          <div className="text-xs text-muted-foreground mt-1">
            来自项目 P{project.index} · {project.title}
          </div>
          <div className="mt-3 text-sm leading-relaxed">{lesson.intro}</div>
          {lesson.highlights && lesson.highlights.length > 0 && (
            <ul className="mt-3 list-disc pl-5 text-sm space-y-1 text-muted-foreground">
              {lesson.highlights.map((h, i) => (
                <li key={i} className="text-foreground">{h}</li>
              ))}
            </ul>
          )}
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 items-center">
          <Badge color={lp.status === 'completed' ? 'green' : lp.status === 'quiz_passed' ? 'blue' : lp.status === 'viewed' ? 'amber' : 'gray'}>
            {lp.status === 'completed' ? '已打卡' : lp.status === 'quiz_passed' ? '自测通过' : lp.status === 'viewed' ? '已浏览' : '未学习'}
          </Badge>
          {lp.lastAttemptAt > 0 && <span className="text-xs text-muted-foreground">上次自测：{new Date(lp.lastAttemptAt).toLocaleString()}</span>}
          {lp.quizTotal > 0 && <span className="text-xs">最近得分 {lp.quizScore}/{lp.quizTotal} ({Math.round((lp.quizScore / lp.quizTotal) * 100)}%)</span>}
          {nextLesson && (
            <Button size="sm" variant="outline" className="ml-auto" onClick={() => navigate(`/lesson/${nextLesson.id}`)}>
              下一小节 →
            </Button>
          )}
        </CardContent>
      </Card>

      {/* 代码编辑器区域 */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle>📓 互动代码区</CardTitle>
            <Tabs
              value={tab}
              onChange={handleTabChange}
              tabs={[
                { value: 'demo', label: '示例代码' },
                { value: 'practice', label: '空白练习' },
                { value: 'answer', label: '参考答案' },
              ]}
            />
            <div className="ml-auto flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={onFormat}>格式化</Button>
              <Button size="sm" variant="outline" onClick={onClear}>清空</Button>
              <Button size="sm" variant="primary" disabled={!pyReady || running} onClick={onRun}>
                {running ? '运行中...' : '▶ 运行代码'}
              </Button>
            </div>
          </div>
          {!pyReady && (
            <Alert variant="warning" className="mt-3">
              Pyodide/Pandas 运行环境正在加载中 ({progress2.message})，首次进入需要约 20-60 秒，后续可离线使用。
            </Alert>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <CodeEditor
            value={code}
            onChange={setCode}
            minHeight={260}
            theme={theme === 'dark' ? 'dark' : 'light'}
            placeholder="在此编写 Python 代码，可直接使用 pandas / numpy / matplotlib，以及内置数据集 /dataset/xxx.csv"
          />
          <ResultPanel result={result} running={running} />
        </CardContent>
      </Card>

      {/* 自测 */}
      <Card id="quiz">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CardTitle>📝 章节自测</CardTitle>
            <Badge color="blue">客观题 {lesson.objectives.length} 道 · 代码题 {lesson.codeQuestions.length} 道</Badge>
          </div>
          {quiz.submitted && (
            <Alert variant={quiz.score / quiz.total >= 0.6 ? 'success' : 'error'} className="mt-3">
              得分：{quiz.score} / {quiz.total}（{Math.round((quiz.score / quiz.total) * 100)}%）
              {quiz.score / quiz.total >= 0.6 ? ' · 恭喜，可打卡保存学习进度！' : ' · 未达到 60% 通过线，请重新尝试。'}
            </Alert>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div>
            <h3 className="font-medium mb-3 text-base">一、客观题（单选 / 判断）</h3>
            <div className="flex flex-col gap-4">
              {lesson.objectives.map((q, i) => {
                const selected = quiz.objectives[i];
                const correct = selected === q.answer;
                return (
                  <div key={i} className="rounded-xl border border-border p-4 bg-background">
                    <div className="flex gap-2 items-start">
                      <Badge color={quiz.submitted ? (correct ? 'green' : 'red') : 'gray'}>{i + 1}</Badge>
                      <div className="flex-1 text-sm font-medium leading-relaxed">{q.question}</div>
                    </div>
                    <div className="mt-3 pl-4 flex flex-col gap-1.5">
                      {q.options.map((opt, oi) => {
                        const isSelected = selected === oi;
                        const isAnswer = quiz.submitted && oi === q.answer;
                        return (
                          <label
                            key={oi}
                            className={
                              'flex items-start gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ' +
                              (isSelected
                                ? 'border-brand bg-brand/10'
                                : 'border-border hover:bg-muted/60') +
                              (isAnswer ? ' border-emerald-500 bg-emerald-500/10' : '')
                            }
                          >
                            <input
                              type="radio"
                              name={`obj-${i}`}
                              disabled={quiz.submitted}
                              checked={isSelected}
                              onChange={() => selectObjective(i, oi)}
                              className="mt-1 accent-brand"
                            />
                            <span className="flex-1">{String.fromCharCode(65 + oi)}. {opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    {quiz.submitted && !correct && (
                      <div className="mt-3 text-xs text-amber-700 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                        💡 解析：{q.explanation || '正确答案为 ' + String.fromCharCode(65 + q.answer)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-3 text-base">二、代码实操题</h3>
            <div className="flex flex-col gap-4">
              {lesson.codeQuestions.map((q, i) => (
                <div key={i} className="rounded-xl border border-border p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge color={quiz.submitted ? (quiz.codeScore[i] >= q.score ? 'green' : 'red') : 'gray'}>代码 {i + 1} · {q.score} 分</Badge>
                    <span className="text-sm text-muted-foreground">{q.instruction}</span>
                  </div>
                  <CodeEditor
                    value={(quiz as any)[`code-${i}`] || q.starterCode}
                    onChange={(v) => {
                      setQuiz((prev) => ({ ...prev, [`code-${i}`]: v } as any));
                    }}
                    minHeight={160}
                    theme={theme === 'dark' ? 'dark' : 'light'}
                    placeholder="在此编写代码，完成题目要求"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={async () => {
                        if (!pyReady) return alert('运行环境尚未就绪');
                        const userCode = (quiz as any)[`code-${i}`] || q.starterCode;
                        setRunning(true);
                        const refR = await execCode(q.referenceCode);
                        const userR = await execCode(userCode);
                        const refs = q.checks.stdoutContains || [];
                        let sc = 0;
                        if (userR.success) {
                          const combined = [userR.logs.join('\n'), ...(userR.textResults || [])].join(' ');
                          if (refs.length === 0) {
                            // 没有指定关键字：若结果与参考代码都包含某个 dataframe/列名，放宽判分
                            sc = userR.dataframes.length >= (q.checks.minDataFrameRows || 0) ? q.score : q.score / 2;
                          } else {
                            sc = refs.every((w) => combined.includes(w)) ? q.score : 0;
                          }
                          if (q.checks.requiredColumns && q.checks.requiredColumns.length > 0 && userR.dataframes.length > 0) {
                            const cols = userR.dataframes[0].columns.map(String);
                            if (!q.checks.requiredColumns.every((c) => cols.includes(c))) sc = Math.floor(sc / 2);
                          }
                        }
                        setQuiz((prev) => {
                          const cr = prev.codeResults.slice();
                          const cs = prev.codeScore.slice();
                          cr[i] = userR;
                          cs[i] = Math.round(sc);
                          return { ...prev, codeResults: cr, codeScore: cs };
                        });
                        setRunning(false);
                      }}
                      disabled={running}
                    >
                      运行并判分
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => {
                      setQuiz((prev) => ({ ...prev, [`code-${i}`]: q.referenceCode } as any));
                    }}>填充参考答案</Button>
                    <div className="ml-auto text-xs text-muted-foreground">得分 {quiz.codeScore[i]}/{q.score}</div>
                  </div>
                  {quiz.codeResults[i] && <div className="mt-3"><ResultPanel result={quiz.codeResults[i]} running={false} emptyMessage="尚未运行" /></div>}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border">
            {!quiz.submitted ? (
              <Button variant="primary" onClick={submitQuiz} disabled={running}>提交并判分</Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => setQuiz({
                  objectives: lesson.objectives.map(() => null),
                  objectivesChecked: lesson.objectives.map(() => false),
                  codeResults: lesson.codeQuestions.map(() => null),
                  codeScore: lesson.codeQuestions.map(() => 0),
                  submitted: false,
                  score: 0,
                  total: 0,
                })}>再做一次</Button>
                {quiz.score / quiz.total >= 0.6 && (
                  <Button variant="primary" onClick={handleCheckin} disabled={lp.status === 'completed'}>
                    {lp.status === 'completed' ? '✓ 已打卡' : '🎯 打卡保存进度'}
                  </Button>
                )}
              </>
            )}
            <div className="ml-auto text-xs text-muted-foreground">
              提示：只有提交后达到 ≥ 60% 正确率，才可完成打卡；进度会自动保存。
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 下一小节导航 */}
      <div className="flex flex-wrap justify-between gap-3">
        <Link to="/learn"><Button variant="outline">← 返回学习中心</Button></Link>
        {nextLesson && (
          <Link to={`/lesson/${nextLesson.id}`}>
            <Button variant="primary">继续：{nextLesson.title} →</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
