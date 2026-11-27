import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuthStore();
  const navigate = useNavigate();

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.email, form.password, form.name);
      }
      navigate('/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Ошибка';
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
            style={{ background: 'var(--accent)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sidebar-bg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold">BizDash</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Дашборд бизнес-метрик</p>
        </div>

        <div className="rounded-2xl shadow-xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div style={{ height: 3, background: 'var(--accent)' }} />
          <div className="p-6">
            <div className="flex rounded-lg mb-6 p-1" style={{ background: 'var(--bg-card2)' }}>
            {(['login', 'register'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className="flex-1 py-1.5 rounded-md text-sm font-medium transition-colors"
                style={{ background: mode === m ? 'var(--accent)' : 'transparent', color: mode === m ? 'white' : 'var(--text-muted)' }}>
                {m === 'login' ? 'Войти' : 'Регистрация'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <Input label="Имя" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Иван Иванов" required />
            )}
            <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="user@example.com" required />
            <Input label="Пароль" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="••••••" required />

            {error && <p className="text-sm text-center" style={{ color: 'var(--danger)' }}>{error}</p>}

            <Button type="submit" disabled={loading} className="w-full mt-1">
              {loading ? 'Загрузка...' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </Button>
          </form>

          </div>
        </div>
      </div>
    </div>
  );
}
