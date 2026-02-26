import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { FieldExtension } from './FieldExtension';
import { IndentExtension } from './IndentExtension';
import './TemplateEditor.css';

export function htmlForEditor(html: string): string {
  return html.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name) => `<span data-field="${name}" class="doc-field">${name}</span>`);
}

interface FormField {
  name: string;
  label: string;
  type?: string;
}

interface TemplateEditorProps {
  initialHtml: string;
  formSchema: FormField[];
  onHtmlChange: (html: string) => void;
  placeholder?: string;
}

export default function TemplateEditor({ initialHtml, formSchema, onHtmlChange, placeholder }: TemplateEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      IndentExtension.configure({ types: ['paragraph', 'heading'] }),
      FieldExtension.configure({ HTMLAttributes: {} }),
    ],
    content: htmlForEditor(initialHtml || ''),
    editorProps: {
      attributes: { class: 'template-editor-body', 'data-placeholder': placeholder || 'Начните вводить текст…' },
      handleDOMEvents: {
        blur: () => {
          if (editor) onHtmlChange(editor.getHTML());
        },
      },
    },
    onUpdate: ({ editor }) => onHtmlChange(editor.getHTML()),
  }, [formSchema.length]);

  const insertField = (fieldName: string, label: string) => {
    editor?.chain().focus().insertField({ fieldName, label }).run();
  };

  return (
    <div className="template-editor">
      <div className="template-editor-toolbar">
        <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} className={editor?.isActive('bold') ? 'active' : ''} title="Жирный">
          <b>Ж</b>
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} className={editor?.isActive('italic') ? 'active' : ''} title="Курсив">
          <i>К</i>
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleUnderline().run()} className={editor?.isActive('underline') ? 'active' : ''} title="Подчёркивание">
          <u>Ч</u>
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} className={editor?.isActive('heading', { level: 1 }) ? 'active' : ''} title="Заголовок 1">
          H1
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} className={editor?.isActive('heading', { level: 2 }) ? 'active' : ''} title="Заголовок 2">
          H2
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} className={editor?.isActive('heading', { level: 3 }) ? 'active' : ''} title="Заголовок 3">
          H3
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} className={editor?.isActive('bulletList') ? 'active' : ''} title="Список">
          •
        </button>
        <button type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={editor?.isActive('orderedList') ? 'active' : ''} title="Нумерованный список">
          1.
        </button>
        <span style={{ marginLeft: 8, color: '#999' }}>|</span>
        <button type="button" onClick={() => editor?.chain().focus().setTextAlign('left').run()} className={editor?.isActive({ textAlign: 'left' }) ? 'active' : ''} title="По левому краю">
          Л
        </button>
        <button type="button" onClick={() => editor?.chain().focus().setTextAlign('center').run()} className={editor?.isActive({ textAlign: 'center' }) ? 'active' : ''} title="По центру">
          Ц
        </button>
        <button type="button" onClick={() => editor?.chain().focus().setTextAlign('right').run()} className={editor?.isActive({ textAlign: 'right' }) ? 'active' : ''} title="По правому краю">
          П
        </button>
        <button type="button" onClick={() => editor?.chain().focus().setTextAlign('justify').run()} className={editor?.isActive({ textAlign: 'justify' }) ? 'active' : ''} title="По ширине">
          Ш
        </button>
        <span style={{ marginLeft: 4, color: '#999' }}>|</span>
        <button type="button" onClick={() => editor?.chain().focus().indent().run()} title="Увеличить отступ (Tab)">
          →
        </button>
        <button type="button" onClick={() => editor?.chain().focus().outdent().run()} title="Уменьшить отступ (Shift+Tab)">
          ←
        </button>
        <span style={{ marginLeft: 8, color: '#999' }}>|</span>
        <select
          title="Вставить поле"
          value=""
          onChange={(e) => {
            const v = e.target.value;
            e.target.value = '';
            if (!v) return;
            const f = formSchema.find((x) => x.name === v);
            if (f) insertField(f.name, f.label || f.name);
          }}
        >
          <option value="">Вставить поле…</option>
          {formSchema.map((f) => (
            <option key={f.name} value={f.name}>
              {f.label || f.name}
            </option>
          ))}
        </select>
      </div>
      <div className="template-editor-content">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
