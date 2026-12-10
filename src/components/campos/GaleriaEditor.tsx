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
    <div className="space-y-2">
      {fotos.map((foto, index) => (
        <div key={index} className="flex gap-2 items-start">
          <div className="flex-1 grid grid-cols-1 gap-2 md:grid-cols-2">
            <input
              className="h-10 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px]"
              value={foto.src}
              onChange={(e) => cambiar(index, 'src', e.target.value)}
              placeholder="Foto (ruta o dirección https)"
            />
            <input
              className="h-10 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px]"
              value={foto.alt}
              onChange={(e) => cambiar(index, 'alt', e.target.value)}
              placeholder="Qué se ve en la foto"
            />
          </div>
          <button
            type="button"
            aria-label={`Quitar foto ${index + 1}`}
            onClick={() => onChange(fotos.filter((_, i) => i !== index))}
            className="h-9 w-9 shrink-0 grid place-items-center rounded-[7px] text-text-muted hover:bg-[#fce8ef] hover:text-text-primary cursor-pointer"
          >
            ✕
          </button>
        </div>
      ))}
      {fotos.length < MAX_FOTOS && (
        <button
          type="button"
          onClick={() => onChange([...fotos, { src: '', alt: '' }])}
          className="h-9 px-3 rounded-[10px] border border-dashed border-border-dark text-[13px] font-extrabold text-text-muted hover:text-text-primary hover:border-accent cursor-pointer"
        >
          + Añadir foto
        </button>
      )}
    </div>
  );
};
