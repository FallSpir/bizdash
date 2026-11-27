import { useState, useCallback } from 'react';
import { useSocket } from '../../hooks/useSocket';
import type { Sale } from '../../types';

interface TickerItem extends Pick<Sale, 'id' | 'amount' | 'region'> {
  productName: string;
  ts: number;
}

export function SalesTicker() {
  const [items, setItems] = useState<TickerItem[]>([]);

  const handleSale = useCallback((data: unknown) => {
    const s = data as Sale & { product?: { name: string } };
    setItems((prev) => [
      { id: s.id, amount: Number(s.amount), region: s.region, productName: s.product?.name ?? '—', ts: Date.now() },
      ...prev.slice(0, 39),
    ]);
  }, []);

  useSocket('sales:created', handleSale);

  if (items.length === 0) return null;

  const doubled = [...items, ...items];

  return (
    <div
      className="flex-shrink-0 border-t overflow-hidden"
      style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border)', height: 36 }}
    >
      <div className="ticker-track h-full items-center" style={{ display: 'flex', alignItems: 'center' }}>
        {doubled.map((item, i) => (
          <div key={`${item.id}-${i}`} className="flex items-center gap-2 whitespace-nowrap flex-shrink-0">
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
              {item.productName}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {item.region} · {Number(item.amount).toLocaleString('ru')} Br
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
