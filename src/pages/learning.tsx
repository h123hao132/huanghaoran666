import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../lib/curriculum';
import { getLessonProgress, markViewed } from '../lib/storage';
import { useProgress } from '../lib/hooks';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, ProgressBar } from '../lib/ui';
import { percent } from '../lib/utils';

const statusBadge = (s: string) => {
  switch (s) {
    case 'completed':
      return <Badge color="green">已打卡</Badge>;
    case 'quiz_passed':
      return <Badge color="blue">自测通过</Badge>;
    case 'viewed':
      return <Badge color="amber">已浏览</Badge>;
    default:
      return <Badge color="gray">未学习</Badge>;
  }
};

export default function Learning() {
  const [progress] = useProgress();
  useEffect(() => {
    if (window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);
  void progress;
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl sm:text-3xl font-bold">学习中心</h1>
        <p className="mt-2 text-muted-foreground text-sm">
          12 个递进式项目 · 从基础 Series 到综合实战，每个小节包含：知识点讲解 · 示例代码 · 练习代码 · 自测题 · 小节打卡
        </p>
      </section>
      <div className="flex flex-col gap-8">
        {PROJECTS.map((p) => {
          const done = p.lessons.filter((l) => getLessonProgress(l.id).status === 'completed').length;
          const pct = Math.round((done / p.lessons.length) * 100);
          return (
            <Card key={p.id} id={p.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-2xl font-bold text-brand">P{p.index}</div>
                  <CardTitle className="text-xl">{p.title}</CardTitle>
                  <Badge color={pct === 100 ? 'green' : pct > 0 ? 'blue' : 'gray'}>{done}/{p.lessons.length} · {pct}%</Badge>
                </div>
                <CardDescription className="mt-2">{p.summary}</CardDescription>
                <ProgressBar value={pct} className="mt-3" />
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {p.lessons.map((l, i) => {
                  const lp = getLessonProgress(l.id);
                  return (
                    <Link
                      key={l.id}
                      to={`/lesson/${l.id}`}
                      onClick={() => markViewed(l.id)}
                      className="flex items-center gap-3 rounded-lg border border-border px-4 py-3 hover:bg-muted/60 transition-colors"
                    >
                      <span className="text-sm text-muted-foreground w-10 shrink-0">#{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{l.title}</div>
                        <div className="text-xs text-muted-foreground truncate">{l.intro.slice(0, 80)}...</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {statusBadge(lp.status)}
                        <span className="text-brand text-sm">学习 →</span>
                      </div>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
