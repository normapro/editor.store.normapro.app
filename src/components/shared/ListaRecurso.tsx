import { useEffect, useState, useMemo } from 'react';
import { authHeaders, esAdministrador } from '../../auth/session';

// Props minimas del componente: solo necesita el endpoint a consultar.
interface ListaRecursoProps<T extends object> {
  endpoint: string;
  titleField: keyof T;
  onAdd?: () => void;
  onEdit?: (id: number | string, item: T) => void; 
  onDelete?: (id: number | string, item: T) => void;
  reloadKey?: number;
}

// Normaliza la respuesta del backend a un array de objetos.
// Soporta array directo o formato { data: [] }.
function parseListResponse<T extends object>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (!payload || typeof payload !== 'object') return [];

  const record = payload as Record<string, unknown>;
  if (Array.isArray(record.data)) return record.data as T[];
  return [];
}

// Obtiene la clave compuesta si es soluciones-ambitos o soluciones-ambitos-sectores
// Si no obtiene el ID tomando la primera columna del objeto.
// Si no existe o no es string/number, usa el indice como fallback.
function resolveItemId<T extends object>(item: T, index: number): number | string {
  const row = item as unknown as Record<string, any>;
  
  // Clave compuesta (Soluciones - Ambitos - Sectores)
  if (row.id_solucion !== undefined && row.id_ambito !== undefined) {
    let composite = `${row.id_solucion}-${row.id_ambito}`;
    if (row.id_sector !== undefined) composite += `-${row.id_sector}`;
    return composite;
  }

  // Primera columna
  const firstKey = Object.keys(row)[0];
  if (firstKey && (typeof row[firstKey] === 'number' || typeof row[firstKey] === 'string')) {
    return row[firstKey];
  }

  // Fallback al indice
  return index;
}

export function ListaRecurso<T extends object>({
  endpoint,
  titleField,
  onAdd,
  onEdit,
  onDelete,
  reloadKey,
}: ListaRecursoProps<T>) {
  // items: filas recibidas desde la API.
  // hasError: controla si se debe mostrar el mensaje rojo generico.
  const [items, setItems] = useState<T[]>([]);
  const [hasError, setHasError] = useState(false);
  
  // --- NUEVO: Estado para el término de búsqueda ---
  const [searchTerm, setSearchTerm] = useState('');
  const puedeBorrar = esAdministrador();

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;

    setHasError(false);

    // Pide la lista al endpoint configurado.
    fetch(endpoint, { headers: authHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error('fetch_failed');
        return res.json();
      })
      .then((data) => {
        // Si sigue montado, guarda la lista parseada.
        if (!cancelled) {
          setItems(parseListResponse<T>(data));
        }
      })
      .catch(() => {
        // Para cualquier error, muestra mensaje generico en rojo.
        if (!cancelled) {
          setHasError(true);
        }
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, [endpoint, reloadKey]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return items;

    return items.filter((item, index) => {
      const id = String(resolveItemId(item, index)).toLowerCase();
      const title = String(item[titleField] ?? '').toLowerCase();
      return id.includes(query) || title.includes(query);
    });
  }, [items, searchTerm, titleField]);

  if (hasError) return <div className="rounded-[10px] border-l-4 border-danger bg-[#fce8ef] px-4 py-3 text-[14px] font-bold text-text-primary">Error al cargar la lista.</div>;

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Barra de busqueda */}
        <div className="relative w-full sm:w-1/3">
          <input
            type="text"
            placeholder="Buscar por ID o título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] placeholder:text-[#999eb1]"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              aria-label="Borrar la búsqueda"
              className="absolute right-3 top-2 text-text-muted hover:text-text-primary cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] w-full sm:w-auto h-[42px] min-w-[120px] cursor-pointer"
        >
          + Añadir
        </button>
      </div>

      <div className="overflow-x-auto rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
        <table className="min-w-full bg-surface">
          <thead className="border-b border-border bg-surface-alt">
            <tr>
              {/* Estructura fija solicitada: solo ID y Title. */}
              <th className="px-5 h-11 text-left text-[12px] font-extrabold text-text-muted">ID</th>
              <th className="px-5 h-11 text-left text-[12px] font-extrabold text-text-muted">Título</th>
              <th className="px-5 h-11 text-right text-[12px] font-extrabold text-text-muted">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredItems.length > 0 ? (
              filteredItems.map((item, index) => {
                const id = resolveItemId(item, index);
                return (
                  <tr key={id} className="hover:bg-surface-hover">
                    <td className="px-5 py-3 text-[13px] text-text-muted">{id}</td>
                    <td className="px-5 py-3 text-[14px] font-bold text-text-primary">{String(item[titleField] ?? '')}</td>
                    <td className="px-5 py-3 text-right text-[13px]">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit?.(id, item)}
                          className="h-9 rounded-[10px] border border-accent bg-surface px-3 font-extrabold text-text-primary hover:bg-surface-hover cursor-pointer"
                        >
                          Editar
                        </button>
                        {/* Solo el administrador borra fichas; la API lo comprueba igualmente. */}
                        {puedeBorrar && (
                          <button
                            type="button"
                            onClick={() => onDelete?.(id, item)}
                            disabled={!onDelete}
                            className="h-9 rounded-[10px] border border-border-dark bg-surface px-3 font-bold text-text-muted hover:border-danger hover:bg-danger/10 hover:text-text-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={3} className="px-5 py-12 text-center text-[14px] text-text-muted">
                  {searchTerm.trim() ? `No se encontraron resultados para "${searchTerm}".` : 'No hay registros.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}