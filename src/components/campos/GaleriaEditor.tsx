import React from 'react';

export interface FotoGaleria {
  src: string;
  alt: string;
}

interface Props {
  value: unknown;
  onChange: (newValue: FotoGaleria[]) => void;
}

const MAX_FOTOS = 12;

const leerFotos = (value: unknown): FotoGaleria[] => {
  if (!Array.isArray(value)) return [];
  return value.map((foto) => ({
    src: String((foto as { src?: unknown } | null)?.src ?? ''),
    alt: String((foto as { alt?: unknown } | null)?.alt ?? ''),
  }));
};

/** Lista de fotos de la galería: ruta o dirección de la foto y texto alternativo. */
export const GaleriaEditor: React.FC<Props> = ({ value, onChange }) => {
  const fotos = leerFotos(value);

  const cambiar = (index: number, campo: keyof FotoGaleria, texto: string) => {
    onChange(fotos.map((foto, i) => (i === index ? { ...foto, [campo]: texto } : foto)));
  };

  return (
    <div className="space-y-3 p-3 border border-border rounded-lg">
      {fotos.map((foto, index) => (
        <div key={index} className="flex gap-2 items-start">
          <div className="flex-1 grid grid-cols-1 gap-2 md:grid-cols-2">
            <input
              className="p-2 border border-border rounded shadow-sm text-sm"
              value={foto.src}
              onChange={(e) => cambiar(index, 'src', e.target.value)}
              placeholder="Foto (ruta o dirección https)"
            />
            <input
              className="p-2 border border-border rounded shadow-sm text-sm"
              value={foto.alt}
              onChange={(e) => cambiar(index, 'alt', e.target.value)}
              placeholder="Qué se ve en la foto"
            />
          </div>
          <button
            type="button"
            aria-label={`Quitar foto ${index + 1}`}
            onClick={() => onChange(fotos.filter((_, i) => i !== index))}
            className="text-red-500 hover:text-red-700 p-1"
          >
            ✕
          </button>
        </div>
      ))}
      {fotos.length < MAX_FOTOS && (
        <button
          type="button"
          onClick={() => onChange([...fotos, { src: '', alt: '' }])}
          className="text-xs text-blue-600 px-3 py-1 rounded border border-blue-200 hover:bg-blue-100"
        >
          + Añadir foto
        </button>
      )}
    </div>
  );
};
