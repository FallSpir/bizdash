import { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className = '', ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</label>}
      <select
        className={`rounded-lg px-3 py-2 text-sm outline-none cursor-pointer ${className}`}
        style={{
          background: 'var(--bg-card2)',
          border: '1px solid var(--border)',
          color: 'var(--text)',
        }}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
