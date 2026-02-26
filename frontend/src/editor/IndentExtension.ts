import { Extension } from '@tiptap/core';

const INDENT_STEP = 40;
const MAX_INDENT = 5;

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    indent: {
      indent: () => ReturnType;
      outdent: () => ReturnType;
    };
  }
}

export const IndentExtension = Extension.create({
  name: 'indent',

  addOptions() {
    return { types: ['paragraph', 'heading', 'listItem'] };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (el) => {
              const v = (el as HTMLElement).getAttribute('data-indent');
              const n = parseInt(v || '0', 10);
              return isNaN(n) ? 0 : Math.min(MAX_INDENT, Math.max(0, n));
            },
            renderHTML: (attrs) => {
              if (!attrs.indent) return {};
              return { 'data-indent': String(attrs.indent), style: `margin-left: ${attrs.indent * INDENT_STEP}px` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      indent:
        () =>
        ({ commands, state }) => {
          const { from } = state.selection;
          const $pos = state.doc.resolve(from);
          const node = $pos.parent;
          const type = node.type.name;
          if (!this.options.types.includes(type)) return false;
          const current = (node.attrs.indent ?? 0) as number;
          const next = Math.min(MAX_INDENT, current + 1);
          return commands.updateAttributes(type, { indent: next });
        },
      outdent:
        () =>
        ({ commands, state }) => {
          const { from } = state.selection;
          const $pos = state.doc.resolve(from);
          const node = $pos.parent;
          const type = node.type.name;
          if (!this.options.types.includes(type)) return false;
          const current = (node.attrs.indent ?? 0) as number;
          const next = Math.max(0, current - 1);
          return commands.updateAttributes(type, { indent: next });
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => this.editor.commands.indent(),
      'Shift-Tab': () => this.editor.commands.outdent(),
    };
  },
});
