import { useId } from 'react';

interface Option<T extends string | number> {
  value: T;
  label: string;
}

/** Groupe de choix accessible (radio ou cases à cocher) avec cibles tactiles ≥ 44 px. */
export function ChoiceGroup<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  multiple = false,
  columns = 2,
}: {
  legend: string;
  options: Option<T>[];
  value: T | T[] | null;
  onChange: (value: T | T[]) => void;
  multiple?: boolean;
  columns?: 1 | 2 | 3;
}) {
  const name = useId();
  const selected = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  const toggle = (v: T) => {
    if (!multiple) return onChange(v);
    const current = Array.isArray(value) ? value : [];
    onChange(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  };
  const grid = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' }[columns];
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className={`grid gap-2 ${grid}`}>
        {options.map((opt) => (
          <label
            key={String(opt.value)}
            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-3 py-2 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${
              selected(opt.value) ? 'border-accent bg-accent/10' : 'border-border bg-surface-raised hover:border-muted'
            }`}
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              className="size-5 accent-[var(--color-accent)]"
              checked={selected(opt.value)}
              onChange={() => toggle(opt.value)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
