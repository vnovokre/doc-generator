import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';

const nav = [
  { to: '/', label: 'Шаблоны' },
  { to: '/admin/users', label: 'Пользователи', admin: true },
  { to: '/admin/templates', label: 'Шаблоны (управление)', admin: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header
        style={{
          padding: '12px 24px',
          background: '#fff',
          borderBottom: '1px solid #e5e5e5',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <nav style={{ display: 'flex', gap: 16 }}>
          {nav
            .filter((item) => !item.admin || user?.role === 'ADMIN')
            .map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
        </nav>
        <span style={{ marginLeft: 'auto', color: '#666' }}>
          {user?.login} ({user?.role})
        </span>
        <button type="button" onClick={handleLogout}>
          Выход
        </button>
      </header>
      <main style={{ flex: 1, padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}
