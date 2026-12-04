import React from 'react';

export interface FichaEvento {
  fecha: string;
  lugar: string;
  organizador: string;
}

interface Props {
  value: unknown;
  onChange: (newValue: FichaEvento) => void;
}

const CAMPOS: Array<{ key: keyof FichaEvento; placeholder: string }> = [
  { key: 'fecha', placeholder: 'Fecha (p. ej. 20 de noviembre de 2026)' },
  { key: 'lugar', placeholder: 'Lugar' },
  { key: 'organizador', placeholder: 'Organiza' },
];

const leerEvento = (value: unknown): FichaEvento => {
  const datos = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  return {
    fecha: String(datos.fecha ?? ''),
    lugar: String(datos.lugar ?? ''),
    organizador: String(datos.organizador ?? ''),
  };
};

/** Ficha del evento: si se deja todo vacío, la noticia no la muestra. */
export const EventoEditor: React.FC<Props> = ({ value, onChange }) => {
  const evento = leerEvento(value);

  return (
    <div className="grid grid-cols-1 gap-2 p-3 border border-border rounded-lg md:grid-cols-3">
      {CAMPOS.map(({ key, placeholder }) => (
        <input
          key={key}
          className="p-2 border border-border rounded shadow-sm text-sm"
          value={evento[key]}
          onChange={(e) => onChange({ ...evento, [key]: e.target.value })}
          placeholder={placeholder}
        />
      ))}
    </div>
  );
};
