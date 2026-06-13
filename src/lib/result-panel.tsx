import React, { useState } from 'react';
import type { ExecResult } from './pyodide';
import { cn } from './utils';
import { Alert, Badge, Button } from './ui';

export const ResultPanel: React.FC<{ result: ExecResult | null; running: boolean; emptyMessage?: string }> = ({
  result,
  running,
  emptyMessage = '运行结果将出现在这里',
}) => {
  const [tab, setTab] = useState<'logs' | 'tables' | 'images'>('logs');
  if (running) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground text-sm bg-muted/30 rounded-xl h-full min-h-[160px]">
        <span className="inline-block w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin mr-2" />
        正在运行代码，请稍候...
      </div>
    );
  }
  if (!result) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground text-sm bg-muted/30 rounded-xl h-full min-h-[160px]">
        {emptyMessage}
      </div>
    );
  }

  const hasLogs = result.logs.length > 0;
  const hasErrors = result.errors.length > 0;
  const hasTables = result.dataframes.length > 0;
  const hasImages = result.images.length > 0;

  return (
    <div className="flex flex-col gap-3 h-full min-h-[160px]">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={tab === 'logs' ? 'primary' : 'outline'} onClick={() => setTab('logs')}>
          输出日志 {hasLogs && <Badge color="blue" className="ml-1">{result.logs.length}</Badge>}
        </Button>
        <Button size="sm" variant={tab === 'tables' ? 'primary' : 'outline'} onClick={() => setTab('tables')} disabled={!hasTables}>
          数据表 {hasTables && <Badge color="green" className="ml-1">{result.dataframes.length}</Badge>}
        </Button>
        <Button size="sm" variant={tab === 'images' ? 'primary' : 'outline'} onClick={() => setTab('images')} disabled={!hasImages}>
          图表 {hasImages && <Badge color="amber" className="ml-1">{result.images.length}</Badge>}
        </Button>
        <div className="ml-auto text-xs text-muted-foreground">
          耗时 {result.duration}ms · 状态：
          {hasErrors ? (
            <Badge color="red" className="ml-1">失败</Badge>
          ) : (
            <Badge color="green" className="ml-1">成功</Badge>
          )}
          {result.timedOut && <Badge color="red" className="ml-1">超时</Badge>}
        </div>
      </div>

      {tab === 'logs' && (
        <div className="flex flex-col gap-2">
          {hasErrors && (
            <Alert variant="error" className="whitespace-pre-wrap font-mono text-xs">
              <div className="font-semibold mb-1 text-red-700">错误信息：</div>
              {result.errors.join('\n')}
            </Alert>
          )}
          <div className="whitespace-pre-wrap font-mono text-xs rounded-xl border border-border bg-muted/40 p-3 min-h-[120px] max-h-[360px] overflow-auto">
            {result.logs.join('\n') || (
              <span className="text-muted-foreground">
                （无输出日志；若定义了 DataFrame 或绘图，请查看上方的 "数据表" 与 "图表" 标签页）
              </span>
            )}
          </div>
        </div>
      )}

      {tab === 'tables' && (
        <div className="flex flex-col gap-4 overflow-auto">
          {result.dataframes.map((df, idx) => (
            <div key={idx}>
              <div className="text-sm font-medium mb-2 text-muted-foreground">
                变量 <span className="text-brand font-mono">{df.name}</span> ({df.rows.length} 行 × {df.columns.length} 列)
              </div>
              <div className="overflow-auto rounded-lg border border-border">
                <table className="text-xs min-w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className={cn('px-3 py-2 text-left font-medium text-muted-foreground border-b border-border')}>#</th>
                      {df.columns.map((c) => (
                        <th key={c} className={cn('px-3 py-2 text-left font-medium text-muted-foreground border-b border-border whitespace-nowrap')}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {df.rows.map((row, r) => (
                      <tr key={r} className="hover:bg-muted/40">
                        <td className="px-3 py-1.5 text-muted-foreground border-b border-border/60">{r}</td>
                        {row.map((cell, c) => (
                          <td key={c} className="px-3 py-1.5 border-b border-border/60 whitespace-nowrap font-mono">
                            {String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'images' && (
        <div className="grid gap-4 md:grid-cols-1">
          {result.images.map((src, i) => (
            <div key={i} className="rounded-xl border border-border bg-white dark:bg-gray-900 p-2 overflow-auto">
              <img src={`data:image/png;base64,${src}`} alt={`图-${i + 1}`} className="max-w-full h-auto" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
