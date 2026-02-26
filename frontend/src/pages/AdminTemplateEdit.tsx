import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../auth';
import TemplateEditor from '../editor/TemplateEditor';

interface FormField {
  name: string;
  label: string;
  type?: string;
}

export default function AdminTemplateEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === 'new' || !id;
  const [name, setName] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [formSchema, setFormSchema] = useState<FormField[]>([]);
  const [mode, setMode] = useState<'visual' | 'html'>('visual');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    apiFetch(`/api/templates/${id}`)
      .then((r) => r.json())
      .then((t) => {
        setName(t.name);
        setHtmlContent(t.htmlContent || '');
        setFormSchema(Array.isArray(t.formSchema) ? t.formSchema : []);
      })
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const addField = () => {
    setFormSchema((prev) => [...prev, { name: `field_${prev.length + 1}`, label: `Поле ${prev.length + 1}`, type: 'text' }]);
  };

  const updateField = (index: number, patch: Partial<FormField>) => {
    setFormSchema((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };

  const removeField = (index: number) => {
    setFormSchema((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isNew) {
        const res = await apiFetch('/api/templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, htmlContent, formSchema }),
        });
        if (!res.ok) throw new Error('Ошибка создания');
        const t = await res.json();
        navigate(`/admin/templates/${t.id}`);
      } else {
        const res = await apiFetch(`/api/templates/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, htmlContent, formSchema }),
        });
        if (!res.ok) throw new Error('Ошибка сохранения');
        navigate('/admin/templates');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="template-edit-page">
      <h1>{isNew ? 'Новый шаблон' : name}</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 4 }}>Название</label>
          <input value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '8px 12px' }} required />
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button type="button" onClick={() => setMode('visual')} style={{ fontWeight: mode === 'visual' ? 'bold' : 'normal' }}>
              Документ
            </button>
            <button type="button" onClick={() => setMode('html')} style={{ fontWeight: mode === 'html' ? 'bold' : 'normal' }}>
              HTML
            </button>
          </div>

          {mode === 'visual' && (
            <TemplateEditor
              key={`editor-${id ?? 'new'}-${mode}`}
              initialHtml={htmlContent}
              formSchema={formSchema}
              onHtmlChange={setHtmlContent}
              placeholder="Начните вводить текст. Используйте панель для форматирования и «Вставить поле» для полей к заполнению."
            />
          )}

          {mode === 'html' && (
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              rows={16}
              style={{ width: '100%', fontFamily: 'monospace', fontSize: 13, padding: 12 }}
              placeholder="<h1>Документ</h1><p>Имя: {{ fullName }}</p>"
            />
          )}
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <strong>Поля формы</strong>
            <button type="button" onClick={addField}>
              + Поле
            </button>
          </div>
          <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
            Добавьте поля — они появятся в выпадающем списке «Вставить поле» в редакторе документа.
          </p>
          {formSchema.map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
              <input
                placeholder="name (латиница)"
                value={f.name}
                onChange={(e) => updateField(i, { name: e.target.value })}
                style={{ width: 140, padding: '6px 8px' }}
              />
              <input
                placeholder="Подпись"
                value={f.label}
                onChange={(e) => updateField(i, { label: e.target.value })}
                style={{ width: 140, padding: '6px 8px' }}
              />
              <select value={f.type || 'text'} onChange={(e) => updateField(i, { type: e.target.value })} style={{ padding: '6px 8px' }}>
                <option value="text">Текст</option>
                <option value="number">Число</option>
                <option value="date">Дата</option>
                <option value="textarea">Текст (многострочный)</option>
              </select>
              <button type="button" onClick={() => removeField(i)}>
                ×
              </button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" disabled={saving}>
            {saving ? 'Сохранение…' : isNew ? 'Создать' : 'Сохранить'}
          </button>
          <button type="button" onClick={() => navigate('/admin/templates')}>
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}
