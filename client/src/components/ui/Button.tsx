import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  children: ReactNode;
}

const variantTextStyle = {
  primary: 'var(--sidebar-bg)',
  secondary: 'var(--text)',
  danger: 'white',
  ghost: 'var(--text)',
};

export function Button({ variant = 'primary', size = 'md', children, className = '', style, ...props }: ButtonProps) {
  const base = 'rounded-lg font-medium transition-opacity hover:opacity-80 disabled:opacity-40 cursor-pointer';
  const sz = size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2 text-sm';

  const bgMap = {
    primary: 'var(--accent)',
    secondary: 'var(--bg-card2)',
    danger: 'var(--danger)',
    ghost: 'transparent',
  };

  return (
    <button
      className={`${base} ${sz} ${className}`}
      style={{ background: bgMap[variant], border: variant === 'secondary' ? '1px solid var(--border)' : 'none', color: variantTextStyle[variant], ...style }}
      {...props}
    >
      {children}
    </button>
  );
}
