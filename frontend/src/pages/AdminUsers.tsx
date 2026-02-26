import { useEffect, useState, FormEvent } from 'react';
import { apiFetch } from '../auth';

interface UserRow {
  id: number;
  login: string;
  role: string;
  createdAt: string;
}

export default function AdminUsers() {
  const [list, setList] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'USER' | 'ADMIN'>('USER');
  const [error, setError] = useState('');

  const load = () => {
    apiFetch('/api/users')
      .then((r) => r.json())
      .then(setList)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await apiFetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: newLogin, password: newPassword, role: newRole }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Ошибка');
      return;
    }
    setNewLogin('');
    setNewPassword('');
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить пользователя?')) return;
    await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
    load();
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h1>Пользователи</h1>
      <form onSubmit={handleCreate} style={{ marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>Логин</label>
          <input
            value={newLogin}
            onChange={(e) => setNewLogin(e.target.value)}
            style={{ padding: '8px 12px' }}
            required
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>Пароль</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={{ padding: '8px 12px' }}
            required
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>Роль</label>
          <select value={newRole} onChange={(e) => setNewRole(e.target.value as 'USER' | 'ADMIN')} style={{ padding: '8px 12px' }}>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
        <button type="submit">Создать</button>
        {error && <span style={{ color: '#b91c1c' }}>{error}</span>}
      </form>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden' }}>
        <thead>
          <tr style={{ background: '#f5f5f5' }}>
            <th style={{ textAlign: 'left', padding: 12 }}>ID</th>
            <th style={{ textAlign: 'left', padding: 12 }}>Логин</th>
            <th style={{ textAlign: 'left', padding: 12 }}>Роль</th>
            <th style={{ textAlign: 'left', padding: 12 }}></th>
          </tr>
        </thead>
        <tbody>
          {list.map((u) => (
            <tr key={u.id} style={{ borderTop: '1px solid #eee' }}>
              <td style={{ padding: 12 }}>{u.id}</td>
              <td style={{ padding: 12 }}>{u.login}</td>
              <td style={{ padding: 12 }}>{u.role}</td>
              <td style={{ padding: 12 }}>
                <button type="button" onClick={() => handleDelete(u.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
