import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { to: '/', label: 'Дашборд' },
  { to: '/sales', label: 'Продажи' },
  { to: '/products', label: 'Продукты' },
  { to: '/analytics', label: 'Аналитика' },
  { to: '/reports', label: 'Отчёты' },
  { to: '/alerts', label: 'Алерты' },
  { to: '/profile', label: 'Профиль' },
];

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isActive = (to: string) => to === '/' ? pathname === '/' : pathname.startsWith(to);

  return (
    <aside className="flex flex-col w-56 h-screen sticky top-0 flex-shrink-0 py-4 px-3"
      style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--border)' }}>
      <div className="px-2 mb-6">
        <h1 className="text-lg font-bold" style={{ color: 'var(--accent)' }}>BizDash</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Аналитика бизнеса</p>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive(to) ? 'font-medium' : 'hover:opacity-80'
            }`}
            style={{
              background: isActive(to) ? 'var(--accent)' : 'transparent',
              color: isActive(to) ? 'var(--sidebar-bg)' : 'var(--text-muted)',
            }}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t pt-3 mt-3" style={{ borderColor: 'var(--border)' }}>
        <button onClick={() => navigate('/profile')}
          className="w-full text-left px-2 mb-2 hover:opacity-80 transition-opacity">
          <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{user?.name}</p>
          <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
          <span className="text-xs px-1.5 py-0.5 rounded mt-1 inline-block"
            style={{ background: 'var(--bg-card2)', color: 'var(--accent)' }}>
            {user?.role}
          </span>
        </button>
        <button onClick={logout}
          className="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover:opacity-80"
          style={{ color: 'var(--danger)' }}>
          Выйти
        </button>
      </div>
    </aside>
  );
}
