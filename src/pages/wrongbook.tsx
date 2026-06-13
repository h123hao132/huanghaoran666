import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../lib/curriculum';
import { getLessonProgress } from '../lib/storage';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '../lib/ui';

export default function WrongBook() {
  const entries = useMemo(() => {
    const list: { lessonTitle: string; lessonId: string; projectTitle: string; objectiveWrong: number[]; codeWrong: number[]; objectiveTotal: number; codeTotal: number }[] = [];
    for (const p of PROJECTS) {
      for (const l of p.lessons) {
        const lp = getLessonProgress(l.id);
        if ((lp.wrongAnswers?.length || 0) + (lp.codeWrongAnswers?.length || 0) > 0) {
          list.push({
            lessonTitle: l.title,
            lessonId: l.id,
            projectTitle: p.title,
            objectiveWrong: lp.wrongAnswers || [],
            codeWrong: lp.codeWrongAnswers || [],
            objectiveTotal: l.objectives.length,
            codeTotal: l.codeQuestions.length,
          });
        }
      }
    }
    return list;
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h1 className="text-2xl sm:text-3xl font-bold">📝 错题本</h1>
        <p className="mt-2 text-sm text-muted-foreground">自动汇总所有课程的答错题目，点击即可跳回对应小节重做。</p>
      </section>

      {entries.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            🎉 还没有错题记录。去 <Link to="/learn" className="text-brand">学习中心</Link> 做几道自测题吧～
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {entries.map((e, idx) => (
          <Card key={e.lessonId}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-3">
                <CardTitle className="text-base">#{idx + 1} · {e.lessonTitle}</CardTitle>
                <Badge color="gray">{e.projectTitle}</Badge>
                {e.objectiveWrong.length > 0 && (
                  <Badge color="red">客观题 · {e.objectiveWrong.length}/{e.objectiveTotal}</Badge>
                )}
                {e.codeWrong.length > 0 && (
                  <Badge color="amber">代码题 · {e.codeWrong.length}/{e.codeTotal}</Badge>
                )}
                <div className="ml-auto">
                  <Link to={`/lesson/${e.lessonId}#quiz`}>
                    <Button size="sm" variant="primary">跳转复习 →</Button>
                  </Link>
                </div>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              错题编号：客观题 {e.objectiveWrong.map((i) => i + 1).join(', ') || '无'}；代码题 {e.codeWrong.map((i) => i + 1).join(', ') || '无'}。
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
