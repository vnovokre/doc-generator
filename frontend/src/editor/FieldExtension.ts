import { Node, mergeAttributes } from '@tiptap/core';

export interface FieldOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    field: {
      insertField: (attrs: { fieldName: string; label?: string }) => ReturnType;
    };
  }
}

export const FieldExtension = Node.create<FieldOptions>({
  name: 'field',

  addOptions() {
    return { HTMLAttributes: {} };
  },

  inline: true,
  group: 'inline',
  atom: true,

  addAttributes() {
    return {
      fieldName: { default: '', parseHTML: (el) => (el as HTMLElement).getAttribute('data-field') || '', renderHTML: (attrs) => ({ 'data-field': attrs.fieldName }) },
      label: { default: '', parseHTML: () => '', renderHTML: () => ({}) },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-field]', getAttrs: (dom) => ({ fieldName: (dom as HTMLElement).getAttribute('data-field') || '' }) }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return ['span', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { class: 'doc-field', 'data-field': node.attrs.fieldName }), `{{ ${node.attrs.fieldName} }}`];
  },

  addNodeView() {
    return ({ node }) => {
      const span = document.createElement('span');
      span.className = 'doc-field-pill';
      span.contentEditable = 'false';
      span.textContent = node.attrs.label || node.attrs.fieldName || '?';
      span.setAttribute('data-field', node.attrs.fieldName);
      return { dom: span, contentDOM: null };
    };
  },

  addCommands() {
    return {
      insertField:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    };
  },
});
