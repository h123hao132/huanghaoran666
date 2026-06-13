import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation, Navigate } from 'react-router-dom';
import { useProgress } from './lib/hooks';
import { PROJECTS, totalLessons } from './lib/curriculum';
import { Button } from './lib/ui';
import { useTheme } from './lib/theme-context';
import { usePyodideProgress } from './lib/pyodide-hook';

const Dashboard = lazy(() => import('./pages/dashboard'));
const Learning = lazy(() => import('./pages/learning'));
const LessonView = lazy(() => import('./pages/lesson'));
const Playground = lazy(() => import('./pages/playground'));
const WrongBook = lazy(() => import('./pages/wrongbook'));
const FinalExam = lazy(() => import('./pages/final-exam'));

const Nav: React.FC = () => {
  const loc = useLocation();
  const { theme, toggle } = useTheme();
  const items = [
    { to: '/', label: '仪表盘', icon: '📊' },
    { to: '/learn', label: '学习中心', icon: '📚' },
    { to: '/playground', label: '代码编辑器', icon: '💻' },
    { to: '/wrongbook', label: '错题本', icon: '📝' },
    { to: '/final', label: '综合测试', icon: '🏆' },
  ];
  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border">
      <div className="container mx-auto flex items-center gap-2 sm:gap-4 py-3 flex-wrap">
        <Link to="/" className="flex items-center gap-2 mr-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand text-white font-bold">
            P
          </span>
          <span className="font-semibold text-base sm:text-lg leading-none">Pandas 学习中心</span>
        </Link>
        <nav className="flex-1 flex items-center gap-1 overflow-x-auto scrollbar-thin">
          {items.map((i) => {
            const active =
              i.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(i.to);
            return (
              <NavLink
                key={i.to}
                to={i.to}
                className={
                  'px-2 sm:px-3 py-1.5 text-sm rounded-md transition-colors whitespace-nowrap ' +
                  (active ? 'bg-brand/10 text-brand font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted')
                }
              >
                <span className="mr-1">{i.icon}</span>
                {i.label}
              </NavLink>
            );
          })}
        </nav>
        <Button size="sm" variant="outline" onClick={toggle}>
          {theme === 'dark' ? '☀️ 亮色' : '🌙 暗色'}
        </Button>
      </div>
    </header>
  );
};

const LoadingIndicator: React.FC = () => {
  const p = usePyodideProgress();
  if (p.stage === 'ready' || p.stage === 'idle') return null;
  return (
    <div className="bg-brand/5 border-b border-brand/20">
      <div className="container mx-auto py-2 text-xs text-brand flex items-center gap-3">
        <span className="inline-block w-3 h-3 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        <span>{p.message}</span>
        <div className="flex-1 h-1 bg-brand/20 rounded-full overflow-hidden max-w-sm">
          <div className="h-full bg-brand" style={{ width: `${p.percent}%` }} />
        </div>
      </div>
    </div>
  );
};

const Footer: React.FC = () => (
  <footer className="border-t border-border mt-10 py-6 text-sm text-muted-foreground">
    <div className="container mx-auto text-center">
      © Pandas 学习中心 · 100% 免费 · 本地浏览器运行，不上传任何数据
    </div>
  </footer>
);

export const App: React.FC = () => {
  useProgress(); // 触发加载
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Nav />
        <LoadingIndicator />
        <main className="flex-1 container mx-auto py-6 px-3 sm:px-4">
          <Suspense
            fallback={
              <div className="py-20 text-center text-muted-foreground">
                <div className="inline-block w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                <div className="mt-3 text-sm">加载中...</div>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/learn" element={<Learning />} />
              <Route path="/lesson/:id" element={<LessonView />} />
              <Route path="/playground" element={<Playground />} />
              <Route path="/wrongbook" element={<WrongBook />} />
              <Route path="/final" element={<FinalExam />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
