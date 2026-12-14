import type { ReactNode } from 'react';

type Tone = 'neutral' | 'accent' | 'warning' | 'danger';
const tones: Record<Tone, string> = {
  neutral: 'bg-surface-raised text-muted',
  accent: 'bg-accent/15 text-accent',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/15 text-danger',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
