import { useEffect, useState, FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch } from '../auth';

interface Template {
  id: number;
  name: string;
  htmlContent: string;
  formSchema: { name: string; label: string; type?: string }[];
}

export default function UserFill() {
  const { id } = useParams<{ id: string }>();
  const [template, setTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiFetch(`/api/templates/${id}`)
      .then((r) => r.json())
      .then((t) => {
        setTemplate(t);
        const init: Record<string, string> = {};
        (t.formSchema || []).forEach((f: { name: string }) => {
          init[f.name] = '';
        });
        setFormData(init);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!template) return;
    setGenerating(true);
    try {
      const res = await apiFetch(`/api/templates/${template.id}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: formData }),
      });
      if (!res.ok) throw new Error('Ошибка генерации');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.name}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setGenerating(false);
    }
  };

  if (loading || !template) return <div>Загрузка...</div>;

  const schema = (template.formSchema || []) as { name: string; label: string; type?: string }[];

  return (
    <div>
      <h1>{template.name}</h1>
      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        {schema.map((f) => (
          <div key={f.name} style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>{f.label || f.name}</label>
            {f.type === 'textarea' ? (
              <textarea
                value={formData[f.name] ?? ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, [f.name]: e.target.value }))}
                rows={4}
                style={{ width: '100%', padding: '8px 12px' }}
              />
            ) : (
              <input
                type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                value={formData[f.name] ?? ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, [f.name]: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px' }}
              />
            )}
          </div>
        ))}
        <button type="submit" disabled={generating}>
          {generating ? 'Генерация…' : 'Скачать PDF'}
        </button>
      </form>
    </div>
  );
}
