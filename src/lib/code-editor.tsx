import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from './utils';

type Tokens = { type: string; text: string }[];

function tokenize(source: string): Tokens {
  const keywords = [
    'import',
    'from',
    'as',
    'def',
    'return',
    'if',
    'else',
    'elif',
    'for',
    'while',
    'in',
    'not',
    'and',
    'or',
    'True',
    'False',
    'None',
    'print',
    'lambda',
    'class',
    'try',
    'except',
    'finally',
    'with',
    'pass',
    'break',
    'continue',
  ];
  const builtins = ['pd', 'np', 'plt', 'list', 'dict', 'str', 'int', 'float', 'len', 'range', 'set', 'bool', 'open', 'sum', 'min', 'max', 'abs'];
  const tokens: Tokens = [];
  let i = 0;
  const len = source.length;
  while (i < len) {
    const ch = source[i];
    if (ch === '\n') {
      tokens.push({ type: 'newline', text: '\n' });
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      let j = i;
      while (j < len && /[ \t]/.test(source[j])) j++;
      tokens.push({ type: 'ws', text: source.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '#') {
      let j = i;
      while (j < len && source[j] !== '\n') j++;
      tokens.push({ type: 'comment', text: source.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < len && source[j] !== quote) {
        if (source[j] === '\\') j += 2;
        else j++;
      }
      tokens.push({ type: 'string', text: source.slice(i, Math.min(j + 1, len)) });
      i = j + 1;
      continue;
    }
    if (/\d/.test(ch)) {
      let j = i;
      while (j < len && /[\d.]/.test(source[j])) j++;
      tokens.push({ type: 'number', text: source.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < len && /[A-Za-z0-9_]/.test(source[j])) j++;
      const word = source.slice(i, j);
      if (keywords.includes(word)) tokens.push({ type: 'keyword', text: word });
      else if (builtins.includes(word)) tokens.push({ type: 'builtin', text: word });
      else if (source[j] === '(') tokens.push({ type: 'func', text: word });
      else tokens.push({ type: 'text', text: word });
      i = j;
      continue;
    }
    tokens.push({ type: 'op', text: ch });
    i++;
  }
  return tokens;
}

function renderTokens(tokens: Tokens, theme: 'light' | 'dark'): React.ReactNode[] {
  const clsMap: Record<string, string> =
    theme === 'dark'
      ? {
          keyword: 'text-pink-400',
          string: 'text-emerald-300',
          number: 'text-sky-300',
          comment: 'text-gray-500 italic',
          builtin: 'text-violet-300',
          func: 'text-amber-300 font-medium',
          text: 'text-gray-200',
          op: 'text-gray-400',
          newline: '',
          ws: '',
        }
      : {
          keyword: 'text-rose-600',
          string: 'text-emerald-700',
          number: 'text-sky-700',
          comment: 'text-gray-400 italic',
          builtin: 'text-violet-700',
          func: 'text-amber-600 font-medium',
          text: 'text-gray-800',
          op: 'text-gray-500',
          newline: '',
          ws: '',
        };
  return tokens.map((t, idx) => (
    <span key={idx} className={clsMap[t.type]}>
      {t.text}
    </span>
  ));
}

export const CodeEditor: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
  theme?: 'light' | 'dark';
}> = ({ value, onChange, placeholder, minHeight = 240, className, theme = 'light' }) => {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineGutterRef = useRef<HTMLDivElement>(null);
  const tokens = useMemo(() => tokenize(value || ''), [value]);
  const lines = (value || '').split('\n').length;
  const lineNumbers = Array.from({ length: Math.max(lines, 5) }, (_, i) => i + 1);

  const handleScroll = () => {
    if (taRef.current && preRef.current && lineGutterRef.current) {
      preRef.current.scrollTop = taRef.current.scrollTop;
      preRef.current.scrollLeft = taRef.current.scrollLeft;
      lineGutterRef.current.scrollTop = taRef.current.scrollTop;
    }
  };
  useEffect(() => {
    handleScroll();
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const v = ta.value;
      ta.value = v.slice(0, start) + '    ' + v.slice(end);
      ta.selectionStart = ta.selectionEnd = start + 4;
      onChange(ta.value);
    }
  };

  return (
    <div
      className={cn(
        'relative flex rounded-xl border border-border bg-background overflow-hidden',
        className,
      )}
      style={{ minHeight }}
    >
      <div
        ref={lineGutterRef}
        className="select-none py-3 pl-3 pr-2 text-right text-xs text-muted-foreground bg-muted/40 font-mono overflow-hidden whitespace-pre"
        style={{ lineHeight: 1.6, width: 48 }}
      >
        {lineNumbers.map((n) => (
          <div key={n}>{n}</div>
        ))}
      </div>
      <div className="relative flex-1">
        <pre
          ref={preRef}
          aria-hidden
          className="absolute inset-0 py-3 px-4 text-sm font-mono whitespace-pre overflow-auto pointer-events-none bg-transparent"
          style={{ lineHeight: 1.6, margin: 0 }}
        >
          {renderTokens(tokens, theme)}
          {value && !value.endsWith('\n') ? '\n' : ''}
        </pre>
        <textarea
          ref={taRef}
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          className="relative z-10 w-full py-3 px-4 text-sm font-mono bg-transparent text-transparent caret-foreground outline-none resize-none whitespace-pre"
          style={{ minHeight, lineHeight: 1.6, tabSize: 4 }}
        />
      </div>
    </div>
  );
};
