import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { Sidebar } from './components/layout/Sidebar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Sales } from './pages/Sales';
import { Products } from './pages/Products';
import { Analytics } from './pages/Analytics';
import { Reports } from './pages/Reports';
import { Alerts } from './pages/Alerts';
import { Profile } from './pages/Profile';

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-3">
      <p className="text-7xl font-bold" style={{ color: 'var(--accent)' }}>404</p>
      <p className="text-lg" style={{ color: 'var(--text-muted)' }}>Страница не найдена</p>
      <Link to="/" className="text-sm hover:opacity-80 transition-opacity" style={{ color: 'var(--accent)' }}>
        ← На главную
      </Link>
    </div>
  );
}

function PrivateLayout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-hidden flex flex-col">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/products" element={<Products />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

function AppRoutes() {
  const { token, user, loadMe, loading } = useAuthStore();

  useEffect(() => {
    if (token && !user) loadMe();
  }, [token]);

  if (token && loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ color: 'var(--text-muted)' }}>
        Загрузка...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
      <Route path="/*" element={token ? <PrivateLayout /> : <Navigate to="/login" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
