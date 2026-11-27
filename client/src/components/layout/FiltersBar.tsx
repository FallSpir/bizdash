import { useFiltersStore } from '../../store/filtersStore';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

const CATEGORIES = ['', 'Электроника', 'Одежда', 'Продукты', 'Мебель', 'Спорт'];
const REGIONS = ['', 'Север', 'Юг', 'Запад', 'Восток', 'Центр'];

export function FiltersBar() {
  const { dateFrom, dateTo, category, region, setFilter, reset } = useFiltersStore();

  return (
    <div className="flex flex-wrap items-end gap-3 px-6 py-3 border-b flex-shrink-0" style={{ background: 'var(--bg-card2)', borderColor: 'var(--border)' }}>
      <Input label="От" type="date" value={dateFrom} onChange={(e) => setFilter('dateFrom', e.target.value)} />
      <Input label="До" type="date" value={dateTo} onChange={(e) => setFilter('dateTo', e.target.value)} />
      <Select
        label="Категория"
        value={category}
        onChange={(e) => setFilter('category', e.target.value)}
        options={CATEGORIES.map((c) => ({ value: c, label: c || 'Все категории' }))}
      />
      <Select
        label="Регион"
        value={region}
        onChange={(e) => setFilter('region', e.target.value)}
        options={REGIONS.map((r) => ({ value: r, label: r || 'Все регионы' }))}
      />
      <Button variant="secondary" size="sm" onClick={reset}>Сброс</Button>
    </div>
  );
}
