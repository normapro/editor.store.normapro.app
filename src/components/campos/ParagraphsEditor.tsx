import React from 'react';

interface Props {
  value: string[]; // Recibe el array de párrafos
  onChange: (newValue: string[]) => void;
}

export const ParagraphsEditor: React.FC<Props> = ({ value = [], onChange }) => {
  
  const updateParagraph = (index: number, text: string) => {
    const newArray = [...value];
    newArray[index] = text;
    onChange(newArray);
  };

  const addParagraph = () => {
    onChange([...value, ""]); // Añade un párrafo vacío al final
  };

  const removeParagraph = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {value.map((parrafo, index) => (
        <div key={index} className="flex gap-2 items-start">
          <textarea
            className="flex-1 min-h-[80px] rounded-[7px] border border-border-dark bg-surface px-3 py-2 text-[15px] leading-relaxed"
            rows={3}
            value={parrafo}
            onChange={(e) => updateParagraph(index, e.target.value)}
            placeholder={`Párrafo ${index + 1}`}
          />
          <button 
            type="button"
            onClick={() => removeParagraph(index)}
            aria-label={`Quitar el párrafo ${index + 1}`}
            className="h-9 w-9 shrink-0 grid place-items-center rounded-[7px] text-text-muted hover:bg-[#fce8ef] hover:text-text-primary cursor-pointer"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addParagraph}
        className="h-9 px-3 rounded-[10px] border border-dashed border-border-dark text-[13px] font-extrabold text-text-muted hover:text-text-primary hover:border-accent cursor-pointer"
      >
        + Añadir otro párrafo
      </button>
    </div>
  );
};