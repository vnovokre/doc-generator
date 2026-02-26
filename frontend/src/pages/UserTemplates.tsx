import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../auth';

interface TemplateRow {
  id: number;
  name: string;
  formSchema: { name: string; label: string }[];
  createdAt: string;
}

export default function UserTemplates() {
  const [list, setList] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/templates')
      .then((r) => r.json())
      .then(setList)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h1>Шаблоны документов</h1>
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
            }}
          >
            <Link to={`/fill/${t.id}`}>{t.name}</Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p>Нет доступных шаблонов.</p>}
    </div>
  );
}
