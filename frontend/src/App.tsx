import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth';
import Login from './pages/Login';
import Layout from './Layout';
import UserTemplates from './pages/UserTemplates';
import UserFill from './pages/UserFill';
import AdminUsers from './pages/AdminUsers';
import AdminTemplates from './pages/AdminTemplates';
import AdminTemplateEdit from './pages/AdminTemplateEdit';

function Private({ children, adminOnly }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <Private>
              <Layout />
            </Private>
          }
        >
          <Route index element={<UserTemplates />} />
          <Route path="fill/:id" element={<UserFill />} />
          <Route
            path="admin/users"
            element={
              <Private adminOnly>
                <AdminUsers />
              </Private>
            }
          />
          <Route
            path="admin/templates"
            element={
              <Private adminOnly>
                <AdminTemplates />
              </Private>
            }
          />
          <Route
            path="admin/templates/new"
            element={
              <Private adminOnly>
                <AdminTemplateEdit />
              </Private>
            }
          />
          <Route
            path="admin/templates/:id"
            element={
              <Private adminOnly>
                <AdminTemplateEdit />
              </Private>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
