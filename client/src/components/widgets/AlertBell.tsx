import { useState, useCallback } from 'react';
import { useSocket } from '../../hooks/useSocket';
import type { Alert } from '../../types';

interface TriggeredAlert {
  alert: Alert;
  value: number;
  id: string;
}

export function AlertBell() {
  const [notifications, setNotifications] = useState<TriggeredAlert[]>([]);
  const [open, setOpen] = useState(false);

  const handleAlert = useCallback((data: unknown) => {
    const d = data as { alert: Alert; value: number };
    setNotifications((prev) => [
      { ...d, id: crypto.randomUUID() },
      ...prev.slice(0, 19),
    ]);
  }, []);

  useSocket('alert:triggered', handleAlert);

  const unread = notifications.length;

  const metricLabel: Record<string, string> = { revenue: 'Выручка', count: 'Продажи', avg_check: 'Ср. чек' };
  const opLabel: Record<string, string> = { gt: '>', lt: '<', eq: '=' };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-lg transition-colors hover:opacity-80"
        style={{ background: 'var(--bg-card2)', color: 'var(--text-muted)' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 text-xs text-white w-5 h-5 rounded-full flex items-center justify-center font-bold"
            style={{ background: 'var(--danger)' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-80 rounded-xl shadow-2xl z-50 overflow-hidden"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="font-semibold text-sm">Алерты</span>
            {unread > 0 && (
              <button className="text-xs" style={{ color: 'var(--text-muted)' }} onClick={() => setNotifications([])}>
                Очистить
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-sm text-center" style={{ color: 'var(--text-muted)' }}>Нет уведомлений</p>
            ) : notifications.map((n) => (
              <div key={n.id} className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <p className="text-sm font-medium">{n.alert.name}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {metricLabel[n.alert.metric]} {opLabel[n.alert.operator]} {n.alert.threshold} → значение: {n.value.toFixed(0)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
