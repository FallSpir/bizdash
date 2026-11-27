import { useState, FormEvent } from 'react';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';

export function Profile() {
  const { user, updateProfile } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nameSuccess, setNameSuccess] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [nameError, setNameError] = useState('');
  const [pwError, setPwError] = useState('');
  const [loading, setLoading] = useState(false);

  const roleLabels: Record<string, string> = { admin: 'Администратор', analyst: 'Аналитик', viewer: 'Наблюдатель' };
  const roleColors: Record<string, string> = { admin: 'var(--danger)', analyst: 'var(--accent)', viewer: 'var(--text-muted)' };

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    setNameError(''); setNameSuccess(false);
    if (!name.trim()) { setNameError('Введите имя'); return; }
    setLoading(true);
    try {
      await updateProfile({ name: name.trim() });
      setNameSuccess(true);
      setTimeout(() => setNameSuccess(false), 3000);
    } catch {
      setNameError('Ошибка сохранения');
    } finally {
      setLoading(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(''); setPwSuccess(false);
    if (!currentPassword || !newPassword) { setPwError('Заполните все поля'); return; }
    if (newPassword !== confirmPassword) { setPwError('Пароли не совпадают'); return; }
    if (newPassword.length < 6) { setPwError('Минимум 6 символов'); return; }
    setLoading(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setPwSuccess(true);
      setTimeout(() => setPwSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setPwError(msg ?? 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <Header title="Профиль" />
      <div className="flex-1 overflow-auto px-6 py-6">
        <div className="max-w-lg flex flex-col gap-4">

          <Card>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
                style={{ background: 'var(--accent)', color: 'var(--sidebar-bg)' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-lg">{user?.name}</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full mt-1 inline-block"
                  style={{ background: 'var(--bg-card2)', color: roleColors[user?.role ?? 'viewer'] }}>
                  {roleLabels[user?.role ?? 'viewer']}
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <p className="font-semibold mb-4">Изменить имя</p>
            <form onSubmit={saveName} className="flex flex-col gap-3">
              <Input label="Имя" value={name} onChange={(e) => setName(e.target.value)} />
              {nameError && <p className="text-sm" style={{ color: 'var(--danger)' }}>{nameError}</p>}
              {nameSuccess && <p className="text-sm" style={{ color: 'var(--success)' }}>Имя обновлено</p>}
              <Button type="submit" size="sm" disabled={loading}>Сохранить имя</Button>
            </form>
          </Card>

          <Card>
            <p className="font-semibold mb-4">Изменить пароль</p>
            <form onSubmit={savePassword} className="flex flex-col gap-3">
              <Input label="Текущий пароль" type="password" value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••" />
              <Input label="Новый пароль" type="password" value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••" />
              <Input label="Подтвердить пароль" type="password" value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••" />
              {pwError && <p className="text-sm" style={{ color: 'var(--danger)' }}>{pwError}</p>}
              {pwSuccess && <p className="text-sm" style={{ color: 'var(--success)' }}>Пароль изменён</p>}
              <Button type="submit" size="sm" disabled={loading}>Изменить пароль</Button>
            </form>
          </Card>

        </div>
      </div>
    </div>
  );
}
