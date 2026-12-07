import React from 'react';

interface Props {
  value: string | string[];
  options: Array<string | { label: string; value: string | number }>;
  onChange: (newValue: string[]) => void;
}

export const Multiselect: React.FC<Props> = ({ value, options = [], onChange }) => {
  const selectedItems: string[] = React.useMemo(() => {
    if (Array.isArray(value)) return value;
    try { return JSON.parse(value || '[]'); } catch { return []; }
  }, [value]);

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        // Si la opción es un objeto usa .value, si es un string usa la propia opción
        const isObject = typeof option === 'object' && option !== null;
        const label = isObject ? (option as any).label : option;
        const val = isObject ? (option as any).value : option;

        const isSelected = selectedItems.includes(val);

        return (
          <button
            key={val}
            type="button"
            onClick={() => {
              if (isSelected) {
                onChange(selectedItems.filter(item => item !== val));
              } else {
                onChange([...selectedItems, val]);
              }
            }}
            className={`px-3 h-8 rounded-[20px] text-[13px] font-bold transition-colors border cursor-pointer ${
              isSelected ? 'bg-accent border-accent text-white' : 'border-border-dark bg-surface hover:bg-surface-hover'
            }`}
          >
            {isSelected ? '✓ ' : '+ '}
            {label}
          </button>
        );
      })}
    </div>
  );
};