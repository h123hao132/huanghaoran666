import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS, totalLessons } from '../lib/curriculum';
import { getLessonProgress, exportBackup, importBackup, resetAll } from '../lib/storage';
import { useProgress } from '../lib/hooks';
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Dialog, ProgressBar } from '../lib/ui';
import { formatDate, percent } from '../lib/utils';
import { listDatasets } from '../lib/datasets';

export default function Dashboard() {
  const [, refresh] = useProgress();
  const [resetOpen, setResetOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState<string>('');

  const stats = useMemo(() => {
    const total = totalLessons();
    let completed = 0;
    let quizPassed = 0;
    let viewed = 0;
    let wrongs = 0;
    let totalScore = 0;
    let totalTotal = 0;
    let lastActivity = 0;
    PROJECTS.forEach((p) => {
      p.lessons.forEach((l) => {
        const lp = getLessonProgress(l.id);
        if (lp.status === 'completed') completed++;
        else if (lp.status === 'quiz_passed') quizPassed++;
        else if (lp.status === 'viewed') viewed++;
        wrongs += (lp.wrongAnswers?.length || 0) + (lp.codeWrongAnswers?.length || 0);
        if (lp.quizTotal > 0) {
          totalScore += lp.quizScore;
          totalTotal += lp.quizTotal;
        }
        lastActivity = Math.max(lastActivity, lp.lastAttemptAt, lp.checkInAt, lp.viewedAt);
      });
    });
    return {
      total,
      completed,
      quizPassed,
      viewed,
      wrongs,
      avgScore: totalTotal > 0 ? Math.round((totalScore / totalTotal) * 100) : 0,
      lastActivity,
    };
  }, [msg]);

  const overallPct = percent(stats.completed, stats.total);

  const weakProjects = useMemo(() => {
    return PROJECTS.map((p) => {
      const pct = percent(
        p.lessons.filter((l) => getLessonProgress(l.id).status === 'completed').length,
        p.lessons.length,
      );
      return { project: p, pct };
    }).sort((a, b) => a.pct - b.pct).slice(0, 3);
  }, [msg]);

  const datasets = listDatasets();

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl sm:text-3xl font-bold">欢迎来到 Pandas 学习中心</h1>
        <p className="mt-2 text-muted-foreground text-sm sm:text-base">
          12 个项目 · {stats.total} 个小节 · 内置 10 份 CSV 数据集 · 浏览器内运行 Python · 100% 永久免费
        </p>
      </section>

      <section className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">总体进度</CardTitle>
            <CardDescription className="text-3xl font-bold text-foreground">{overallPct}%</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressBar value={overallPct} />
            <div className="mt-2 text-xs text-muted-foreground">
              已打卡 {stats.completed} / {stats.total} 小节
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">已打卡小节</CardTitle>
            <CardDescription className="text-3xl font-bold text-brand">{stats.completed}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              自测通过 <span className="text-foreground font-medium">{stats.quizPassed}</span> · 已浏览 <span className="text-foreground font-medium">{stats.viewed}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">自测平均分数</CardTitle>
            <CardDescription className="text-3xl font-bold text-emerald-600">{stats.avgScore}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">错题总数：{stats.wrongs} 道</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">最近活动时间</CardTitle>
            <CardDescription className="text-xl font-bold">
              {stats.lastActivity ? formatDate(stats.lastActivity) : '暂无'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/learn">
              <Button size="sm" variant="primary">继续学习 →</Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>各项目进度</CardTitle>
            <CardDescription>点击跳转至对应项目学习页面</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {PROJECTS.map((p) => {
              const done = p.lessons.filter((l) => getLessonProgress(l.id).status === 'completed').length;
              const pct = Math.round((done / p.lessons.length) * 100);
              return (
                <Link key={p.id} to={`/learn#${p.id}`} className="block group">
                  <div className="flex items-center gap-3 rounded-lg hover:bg-muted/60 px-3 py-2 transition-colors">
                    <div className="text-sm font-medium w-10 shrink-0 text-brand">P{p.index}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate group-hover:text-brand">{p.title}</div>
                      <div className="text-xs text-muted-foreground">{done}/{p.lessons.length} 小节完成</div>
                      <ProgressBar value={pct} className="mt-2" />
                    </div>
                    <Badge color={pct === 100 ? 'green' : pct > 0 ? 'blue' : 'gray'}>{pct}%</Badge>
                  </div>
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>薄弱知识点</CardTitle>
            <CardDescription>优先攻克未完成比例较高的项目</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {weakProjects.map((w) => (
              <Link key={w.project.id} to={`/learn#${w.project.id}`} className="rounded-lg border border-border p-3 hover:bg-muted/60 transition-colors">
                <div className="text-sm font-medium">P{w.project.index} · {w.project.title}</div>
                <div className="mt-1 flex items-center gap-2">
                  <ProgressBar value={w.pct} className="flex-1" />
                  <span className="text-xs text-muted-foreground">{w.pct}%</span>
                </div>
              </Link>
            ))}
            {weakProjects.every((w) => w.pct === 100) && (
              <div className="text-sm text-muted-foreground">全部项目已完成，非常棒！</div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>内置数据集</CardTitle>
            <CardDescription>所有数据集均已挂载到运行环境，使用 <code className="bg-muted px-1 rounded">/dataset/xxx.csv</code> 读取</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {datasets.map((d) => (
                <div key={d.name} className="rounded-lg border border-border p-2 text-xs">
                  <div className="font-mono font-medium text-brand">{d.name}</div>
                  <div className="text-muted-foreground">共 {d.rows} 行</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>本地数据管理</CardTitle>
            <CardDescription>所有学习进度仅保存在本机浏览器，可随时导出备份或重置</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Alert variant="info">
              导出的 JSON 文件可保存在本地或云盘；更换设备/浏览器时导入即可恢复进度。
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary" onClick={() => {
                const blob = new Blob([exportBackup()], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `pandas-progress-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}>
                导出学习进度
              </Button>
              <Button size="sm" variant="outline" onClick={() => setResetOpen(true)}>重置所有学习数据</Button>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              <label className="text-xs text-muted-foreground">导入备份 JSON：</label>
              <textarea
                rows={3}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="粘贴备份 JSON 内容..."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-mono"
              />
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => {
                  if (!importText.trim()) {
                    setMsg('请先粘贴 JSON 内容');
                    return;
                  }
                  const ok = importBackup(importText);
                  setMsg(ok ? '导入成功，已刷新进度' : '导入失败：JSON 格式无效');
                  refresh();
                }}>从文本导入</Button>
                <Button size="sm" variant="ghost" onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'application/json,.json';
                  input.onchange = () => {
                    const f = input.files?.[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = () => {
                      const ok = importBackup(String(r.result || ''));
                      setMsg(ok ? '文件导入成功' : '文件导入失败');
                      refresh();
                    };
                    r.readAsText(f);
                  };
                  input.click();
                }}>选择文件导入</Button>
              </div>
              {msg && <div className="text-xs text-brand">{msg}</div>}
            </div>
          </CardContent>
        </Card>
      </section>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} title="确认重置学习数据？">
        <p className="text-sm text-muted-foreground">
          此操作将清空本机所有学习进度、打卡记录、自测成绩与错题数据，且<b>不可撤销</b>。确定执行吗？
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => setResetOpen(false)}>取消</Button>
          <Button size="sm" variant="destructive" onClick={() => {
            if (confirm('再次确认：清除全部学习进度？')) {
              resetAll();
              setResetOpen(false);
              refresh();
              setMsg('已清空本地数据');
            }
          }}>我确认清除</Button>
        </div>
      </Dialog>
    </div>
  );
}
