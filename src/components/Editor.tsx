import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { python } from '@codemirror/lang-python';
import { sql, PostgreSQL } from '@codemirror/lang-sql';

// colours come from the theme tokens, so light and dark both stay readable
const colours = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.bool, t.null], color: 'var(--code-keyword)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--code-string)' },
  { tag: [t.number], color: 'var(--code-number)' },
  { tag: [t.comment], color: 'var(--color-muted)', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.definition(t.variableName), t.className, t.typeName], color: 'var(--code-name)' },
]);

export function Editor({ value, lang, onChange, label }: { value: string; lang: 'python' | 'sql'; onChange: (v: string) => void; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    view.current = new EditorView({
      doc: value,
      parent: host.current!,
      extensions: [
        basicSetup,
        EditorView.lineWrapping,
        syntaxHighlighting(colours),
        keymap.of([indentWithTab]),
        indentUnit.of('    '),
        lang === 'python' ? python() : sql({ dialect: PostgreSQL }),
        EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
        EditorView.updateListener.of((u) => u.docChanged && change.current(u.state.doc.toString())),
      ],
    });
    return () => view.current?.destroy();
  }, [lang, label]);

  // outside changes, such as Reset or Show solution
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  return <div className="editor" ref={host} />;
}
