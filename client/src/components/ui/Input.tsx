import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</label>}
      <input
        className={`rounded-lg px-3 py-2 text-sm outline-none transition-colors ${className}`}
        style={{
          background: 'var(--bg-card2)',
          border: '1px solid var(--border)',
          color: 'var(--text)',
        }}
        {...props}
      />
    </div>
  );
}
