import { useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

interface HtmlEditorProps {
  value: unknown;
  onChange: (newValue: string) => void;
}

/**
 * Texto con formato que se guarda como HTML (un solo texto, no una lista).
 * Igual que el prólogo de Informes, con subtítulos, listas, enlaces y cita.
 */
export function HtmlEditor({ value, onChange }: HtmlEditorProps) {
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const html = typeof value === 'string' ? value : '';

  return (
    <div className="quill-container overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex justify-end border-b border-border p-2">
        <button
          type="button"
          onClick={() => setIsHtmlMode(!isHtmlMode)}
          className={`flex items-center gap-2 rounded px-3 py-1 text-xs font-medium transition-colors ${isHtmlMode
              ? 'bg-accent text-white'
              : 'bg-accent border border-border text-text-secondary hover:opacity-90'
            }`}
        >
          {isHtmlMode ? 'Ver Editor' : 'Ver HTML'}
        </button>
      </div>

      {isHtmlMode ? (
        <textarea
          className="w-full min-h-[250px] p-4 font-mono text-sm outline-none"
          value={html}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Escribe tu HTML aquí..."
        />
      ) : (
        <ReactQuill
          theme="snow"
          value={html}
          onChange={onChange}
          modules={{
            toolbar: [
              [{ header: [2, 3, false] }],
              ['bold', 'italic', 'underline'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['blockquote', 'link', 'clean'],
            ],
          }}
        />
      )}

      <style>{`
        .ql-toolbar.ql-snow { border: none; border-bottom: 1px solid var(--border); }
        .ql-container.ql-snow { border: none; min-height: 250px; font-size: 1rem; }
        .ql-editor { min-height: 250px; }
      `}</style>
    </div>
  );
}
