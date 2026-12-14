import type { ReactNode } from 'react';

type Tone = 'info' | 'success' | 'warning' | 'error';
const styles: Record<Tone, { box: string; icon: string; label: string }> = {
  info: { box: 'border-border bg-surface-raised text-text', icon: 'ℹ', label: 'Information' },
  success: { box: 'border-accent/60 bg-accent/10 text-text', icon: '✓', label: 'Succès' },
  warning: { box: 'border-warning/60 bg-warning/10 text-text', icon: '!', label: 'Attention' },
  error: { box: 'border-danger/60 bg-danger-surface text-text', icon: '✕', label: 'Erreur' },
};

/** Message d'état : la couleur est toujours doublée d'une icône et d'un texte (jamais couleur seule). */
export function Notice({ tone = 'info', children, role }: { tone?: Tone; children: ReactNode; role?: 'status' | 'alert' }) {
  const s = styles[tone];
  return (
    <div role={role} className={`flex gap-3 rounded-[var(--radius-control)] border p-3 text-sm ${s.box}`}>
      <span aria-hidden="true" className="font-bold">
        {s.icon}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
