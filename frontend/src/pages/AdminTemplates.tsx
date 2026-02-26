import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../auth';

interface TemplateRow {
  id: number;
  name: string;
  formSchema: unknown[];
  createdAt: string;
}

export default function AdminTemplates() {
  const [list, setList] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/templates')
      .then((r) => r.json())
      .then(setList)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Удалить шаблон «${name}»?`)) return;
    await apiFetch(`/api/templates/${id}`, { method: 'DELETE' });
    setList((prev) => prev.filter((t) => t.id !== id));
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h1>Шаблоны</h1>
      <p>
        <Link to="/admin/templates/new">+ Добавить шаблон</Link>
      </p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {list.map((t) => (
          <li
            key={t.id}
            style={{
              padding: '12px 16px',
              background: '#fff',
              marginBottom: 8,
              borderRadius: 6,
              border: '1px solid #e5e5e5',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Link to={`/admin/templates/${t.id}`}>{t.name}</Link>
            <button type="button" onClick={() => handleDelete(t.id, t.name)}>
              Удалить
            </button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p>Нет шаблонов.</p>}
    </div>
  );
}
