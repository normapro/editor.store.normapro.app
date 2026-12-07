import { useEffect, useRef, useState } from "react";
import { ImageIcon, X } from "lucide-react";
import API_ENDPOINTS from "../../config/api";
import type { Fichero } from "../../types";
import { authHeaders } from "../../auth/session";
import { describeApiError } from "../shared/apiError";
import { subirFichero } from "../shared/subirFichero";

interface CampoImagenProps {
  value: string;
  onChange: (valor: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

const esDireccion = (valor: string): boolean => /^https?:\/\//.test(valor.trim());

// Campo de imagen: se elige de la biblioteca (o se sube allí) y se guarda su dirección completa.
// Sigue admitiendo el nombre de un fichero que ya está en la web, escrito a mano, como hasta ahora.
export default function CampoImagen({ value, onChange, disabled, ariaLabel }: CampoImagenProps) {
  const [abierta, setAbierta] = useState(false);
  const [imagenes, setImagenes] = useState<Fichero[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const selectorRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!abierta) return;
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;
    const params = new URLSearchParams({ tipo: "imagen" });
    if (busqueda.trim()) params.set("q", busqueda.trim());

    const espera = window.setTimeout(() => {
      fetch(`${API_ENDPOINTS.EDITOR_FICHEROS}?${params.toString()}`, { headers: authHeaders() })
        .then(async (res) => {
          if (!res.ok) {
            const texto = await describeApiError(res, "No se pudo cargar la biblioteca");
            if (!cancelled) setError(texto);
            return;
          }
          const data = (await res.json()) as Fichero[];
          if (!cancelled) {
            setImagenes(data);
            setError(null);
          }
        })
        .catch(() => {
          if (!cancelled) setError("No se pudo cargar la biblioteca.");
        });
    }, 250);

    // Limpieza del efecto.
    return () => {
      cancelled = true;
      window.clearTimeout(espera);
    };
  }, [abierta, busqueda]);

  const elegir = (url: string) => {
    onChange(url);
    setAbierta(false);
  };

  const subir = async (lista: FileList | null) => {
    const fichero = lista?.[0];
    if (!fichero) return;
    setSubiendo(true);
    setError(null);
    try {
      const subido = await subirFichero(fichero);
      elegir(subido.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir la imagen.");
    } finally {
      setSubiendo(false);
      if (selectorRef.current) selectorRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-16 w-16 flex-none place-items-center overflow-hidden rounded-[7px] border border-border bg-surface-alt">
          {esDireccion(value) ? (
            <img src={value} alt="" className="h-full w-full object-contain" />
          ) : (
            <ImageIcon size={22} className="text-text-muted" aria-hidden="true" />
          )}
        </span>
        <button
          type="button"
          onClick={() => setAbierta((prev) => !prev)}
          disabled={disabled}
          className="h-10 rounded-[10px] border border-accent bg-surface px-4 text-[14px] font-extrabold text-text-primary hover:bg-surface-hover cursor-pointer disabled:opacity-50"
        >
          {abierta ? "Cerrar la biblioteca" : "Elegir imagen"}
        </button>
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="flex h-10 items-center gap-1 rounded-[10px] px-2 text-[13px] font-bold text-text-muted hover:bg-surface-hover cursor-pointer"
          >
            <X size={14} aria-hidden="true" /> Quitar
          </button>
        )}
      </div>

      <input
        type="text"
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
        placeholder="O escribe el nombre de un fichero que ya está en la web"
        className="h-[42px] rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] text-text-primary placeholder:text-[#999eb1] disabled:bg-surface-alt disabled:opacity-60"
      />

      {abierta && (
        <div className="flex flex-col gap-3 rounded-[10px] border border-border bg-surface-alt p-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o descripción"
              className="h-10 min-w-0 flex-1 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] placeholder:text-[#999eb1]"
            />
            <button
              type="button"
              onClick={() => selectorRef.current?.click()}
              disabled={subiendo}
              className="h-10 rounded-[10px] bg-accent px-4 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
            >
              {subiendo ? "Subiendo…" : "Subir nueva"}
            </button>
            <input ref={selectorRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => subir(e.target.files)} />
          </div>

          {error && <p className="text-[13px] font-bold text-danger">{error}</p>}

          <div className="grid max-h-[320px] grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2 overflow-y-auto">
            {imagenes.map((imagen) => (
              <button
                key={imagen.id}
                type="button"
                onClick={() => elegir(imagen.url)}
                title={imagen.alt ?? imagen.nombre}
                className={`flex min-w-0 flex-col gap-1 rounded-[7px] bg-surface p-1.5 text-left cursor-pointer ${
                  imagen.url === value ? "shadow-[0_0_0_2px_#00B2E3]" : "hover:shadow-[0_0_0_1px_#010D3D]"
                }`}
              >
                <img src={imagen.url} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[5px] bg-surface-alt object-contain" />
                <span className="truncate text-[12px]">{imagen.nombre}</span>
              </button>
            ))}
            {!imagenes.length && !error && (
              <p className="col-span-full py-6 text-center text-[13px] text-text-muted">No hay imágenes. Sube una con «Subir nueva».</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
