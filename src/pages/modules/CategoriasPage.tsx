import { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import API_ENDPOINTS from "../../config/api";
import type { CategoriaLista } from "../../types";
import { authHeaders, esAdministrador } from "../../auth/session";
import { describeApiError } from "../../components/shared/apiError";

interface Lista {
  titulo: string;
  ayuda: string;
  lectura: string;
  escritura: string;
}

const LISTAS: Lista[] = [
  {
    titulo: "Categorías de pack",
    ayuda: "Son las pestañas de la sección de soluciones de la portada, en este orden. Cada pack elige la suya.",
    lectura: API_ENDPOINTS.CATEGORIAS_PACKS,
    escritura: API_ENDPOINTS.CATEGORIAS_PACKS_EDITOR,
  },
  {
    titulo: "Categorías de informe",
    ayuda: "La lista que ofrece el informe. La web pinta el nombre tal cual: escríbelo con sus mayúsculas y tildes.",
    lectura: API_ENDPOINTS.CATEGORIAS_INFORMES,
    escritura: API_ENDPOINTS.CATEGORIAS_INFORMES_EDITOR,
  },
];

const claseCampo = "h-10 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px]";
const claseBoton = "h-10 rounded-[10px] border border-accent bg-surface px-4 text-[14px] font-extrabold hover:bg-surface-hover cursor-pointer disabled:cursor-default disabled:opacity-50";

// Una fila editable: nombre y orden se guardan juntos.
function FilaCategoria({ categoria, lista, onCambio }: { categoria: CategoriaLista; lista: Lista; onCambio: (texto: string | null, error?: boolean) => void }) {
  const [nombre, setNombre] = useState(categoria.description);
  const [orden, setOrden] = useState(categoria.orden === null ? "" : String(categoria.orden));
  const cambiada = nombre !== categoria.description || orden !== (categoria.orden === null ? "" : String(categoria.orden));

  const pedir = async (metodo: "PUT" | "DELETE") => {
    try {
      const res = await fetch(`${lista.escritura}/${categoria.id_categoria}`, {
        method: metodo,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: metodo === "PUT" ? JSON.stringify({ description: nombre, orden }) : undefined,
      });
      if (!res.ok) {
        onCambio(await describeApiError(res, metodo === "PUT" ? "No se pudo guardar" : "No se pudo eliminar"), true);
        return;
      }
      onCambio(metodo === "PUT" ? "Guardado." : "Eliminada.");
    } catch {
      onCambio("No se pudo conectar con la API.", true);
    }
  };

  const eliminar = () => {
    if (window.confirm(`Vas a eliminar «${categoria.description}». ¿Continuar?`)) pedir("DELETE");
  };

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-[10px] border border-border bg-surface px-3 py-2">
      <input aria-label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} className={`${claseCampo} min-w-0 flex-1`} />
      <input aria-label="Orden" type="number" value={orden} onChange={(e) => setOrden(e.target.value)} className={`${claseCampo} w-20`} />
      <button type="button" onClick={() => pedir("PUT")} disabled={!cambiada || !nombre.trim()} className={claseBoton}>
        Guardar
      </button>
      {esAdministrador() && (
        <button type="button" onClick={eliminar} className="h-10 rounded-[10px] px-3 text-[13px] font-bold text-danger hover:bg-surface-hover cursor-pointer">
          Eliminar
        </button>
      )}
    </li>
  );
}

function ListaCategorias({ lista }: { lista: Lista }) {
  const [categorias, setCategorias] = useState<CategoriaLista[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [nueva, setNueva] = useState("");
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;
    fetch(lista.lectura)
      .then(async (res) => {
        if (!res.ok) throw new Error(await describeApiError(res, "No se pudo cargar la lista"));
        const data = (await res.json()) as CategoriaLista[];
        if (!cancelled) setCategorias(data);
      })
      .catch((e) => {
        if (!cancelled) setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo cargar la lista." });
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, [lista, reloadKey]);

  const avisar = (texto: string | null, error = false) => {
    setMensaje(texto ? { tipo: error ? "error" : "ok", texto } : null);
    if (!error) setReloadKey((prev) => prev + 1);
  };

  const anadir = async () => {
    try {
      const res = await fetch(lista.escritura, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ description: nueva, orden: categorias.length + 1 }),
      });
      if (!res.ok) {
        avisar(await describeApiError(res, "No se pudo añadir"), true);
        return;
      }
      setNueva("");
      avisar("Añadida.");
    } catch {
      avisar("No se pudo conectar con la API.", true);
    }
  };

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-[10px] bg-surface p-5 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
      <h2 className="text-[20px] font-extrabold">{lista.titulo}</h2>
      <p className="text-[13px] text-text-secondary">{lista.ayuda}</p>

      {mensaje && (
        <div
          role="status"
          className={`rounded-[10px] border-l-4 px-4 py-3 text-[14px] font-bold ${
            mensaje.tipo === "ok" ? "border-[#64D8CC] bg-[#e0f7f5]" : "border-danger bg-[#fce8ef]"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      <div className="flex gap-2 px-3 text-[12px] font-bold text-text-muted">
        <span className="flex-1">Nombre</span>
        <span className="w-20">Orden</span>
      </div>
      <ul className="flex flex-col gap-2">
        {categorias.map((categoria) => (
          // La clave cambia al recargar para que cada fila vuelva a leer sus valores.
          <FilaCategoria key={`${categoria.id_categoria}-${reloadKey}`} categoria={categoria} lista={lista} onCambio={avisar} />
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <input
          aria-label={`Nueva en ${lista.titulo}`}
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          placeholder="Nombre de la nueva"
          className={`${claseCampo} min-w-0 flex-1`}
        />
        <button type="button" onClick={anadir} disabled={!nueva.trim()} className={claseBoton}>
          Añadir
        </button>
      </div>
    </section>
  );
}

export default function CategoriasPage() {
  return (
    <>
      <Header title="Categorías" subtitle="Listas cerradas de packs e informes" />
      <main className="p-4 md:p-8">
        <div className="mx-auto grid max-w-[880px] gap-6">
          {LISTAS.map((lista) => (
            <ListaCategorias key={lista.titulo} lista={lista} />
          ))}
        </div>
      </main>
    </>
  );
}
