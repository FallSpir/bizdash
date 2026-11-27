import { ReactNode } from 'react';
import { AlertBell } from '../widgets/AlertBell';
import { ThemeToggle } from '../ui/ThemeToggle';

interface HeaderProps {
  title: string;
  actions?: ReactNode;
}

export function Header({ title, actions }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="flex items-center gap-2">
        {actions}
        <ThemeToggle />
        <AlertBell />
      </div>
    </header>
  );
}
