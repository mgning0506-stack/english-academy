import type { HTMLAttributes, ReactNode } from 'react';

export function Card({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={`rounded-[var(--radius-card)] bg-surface p-4 sm:p-5 ${className}`} {...props} />;
}

export function CardTitle({ children, as: Tag = 'h2' }: { children: ReactNode; as?: 'h2' | 'h3' }) {
  return <Tag className="text-lg font-semibold text-text">{children}</Tag>;
}
