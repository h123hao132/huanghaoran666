import React from 'react';
import { cn } from './utils';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
};

export const Button: React.FC<ButtonProps> = ({ className, variant = 'primary', size = 'md', children, ...rest }) => {
  const variantCls = {
    primary: 'bg-brand text-white hover:bg-brand-700 active:bg-brand-800',
    secondary: 'bg-muted text-foreground hover:bg-accent',
    outline: 'border border-border bg-background hover:bg-muted',
    ghost: 'hover:bg-muted',
    destructive: 'bg-red-600 text-white hover:bg-red-700',
  }[variant];
  const sizeCls = {
    sm: 'px-2 py-1 text-sm rounded-md',
    md: 'px-3 py-2 text-sm rounded-lg',
    lg: 'px-4 py-2.5 text-base rounded-lg',
  }[size];
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        variantCls,
        sizeCls,
        className,
      )}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...rest }) => (
  <div
    {...rest}
    className={cn('bg-card text-card-foreground rounded-xl border border-border shadow-sm', className)}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...rest }) => (
  <div {...rest} className={cn('p-5 pb-3 space-y-1', className)}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, children, ...rest }) => (
  <h3 {...rest} className={cn('text-lg font-semibold leading-tight', className)}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className,
  children,
  ...rest
}) => (
  <p {...rest} className={cn('text-sm text-muted-foreground', className)}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...rest }) => (
  <div {...rest} className={cn('p-5 pt-2', className)}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...rest }) => (
  <div {...rest} className={cn('p-5 pt-0 flex items-center gap-2', className)}>
    {children}
  </div>
);

export const ProgressBar: React.FC<{ value: number; className?: string }> = ({ value, className }) => (
  <div className={cn('h-2 rounded-full bg-muted overflow-hidden', className)}>
    <div
      className="h-full bg-brand transition-all duration-500"
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);

export const Badge: React.FC<{ children: React.ReactNode; color?: 'blue' | 'green' | 'red' | 'gray' | 'amber' | string; className?: string }> = ({
  children,
  color = 'blue',
  className,
}) => {
  const map: Record<string, string> = {
    blue: 'bg-brand/10 text-brand border-brand/30',
    green: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
    red: 'bg-red-500/10 text-red-600 border-red-500/30',
    gray: 'bg-muted text-muted-foreground border-border',
    amber: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium', map[color] || map.blue, className)}>
      {children}
    </span>
  );
};

export const Dialog: React.FC<{ open: boolean; onClose: () => void; title?: string; children: React.ReactNode }> = ({
  open,
  onClose,
  title,
  children,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-card text-card-foreground rounded-2xl shadow-xl border border-border max-w-2xl w-full max-h-[85vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-border flex justify-between items-center">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button className="text-muted-foreground hover:text-foreground text-xl leading-none" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export const Tabs: React.FC<{
  value: string;
  onChange: (v: string) => void;
  tabs: { value: string; label: string }[];
  className?: string;
}> = ({ value, onChange, tabs, className }) => (
  <div className={cn('inline-flex items-center gap-1 rounded-lg bg-muted p-1', className)}>
    {tabs.map((t) => (
      <button
        key={t.value}
        onClick={() => onChange(t.value)}
        className={cn(
          'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
          value === t.value ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {t.label}
      </button>
    ))}
  </div>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...rest }) => (
  <input
    {...rest}
    className={cn(
      'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/30',
      className,
    )}
  />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...rest }) => (
  <textarea
    {...rest}
    className={cn(
      'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/30 font-mono',
      className,
    )}
  />
);

export const Separator: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('h-px w-full bg-border', className)} />
);

export const Alert: React.FC<{ variant?: 'info' | 'success' | 'warning' | 'error'; children: React.ReactNode; className?: string }> = ({
  children,
  variant = 'info',
  className,
}) => {
  const map = {
    info: 'bg-brand/10 border-brand/30 text-brand',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700',
    warning: 'bg-amber-500/10 border-amber-500/30 text-amber-700',
    error: 'bg-red-500/10 border-red-500/30 text-red-700',
  }[variant];
  return <div className={cn('rounded-xl border px-4 py-3 text-sm', map, className)}>{children}</div>;
};
