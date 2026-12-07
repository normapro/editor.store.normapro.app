import { useEffect, useState, type DragEvent } from "react";
import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import Header from "../../components/layout/Header";
import API_ENDPOINTS from "../../config/api";
import { authHeaders } from "../../auth/session";
import { describeApiError } from "../../components/shared/apiError";

type ClaveSeccion = "packs" | "aplicaciones" | "destacados";

interface Elemento {
  id: number;
  nombre: string;
}

// Lo que devuelven las lecturas públicas: los packs traen id_pack y las aplicaciones id_app.
interface FilaApi {
  id_pack?: number;
  id_app?: number;
  description: string;
}

interface Seccion {
  clave: ClaveSeccion;
  nombre: string;
  ayuda: string;
  lectura: string;
  guardar: string;
  // Cuántas se ven sin pulsar «Ver todos»; sin valor, se ven todas.
  visibles?: number;
  puedeQuitar?: boolean;
}

const SECCIONES: Seccion[] = [
  {
    clave: "packs",
    nombre: "Soluciones de la portada",
    ayuda: "Las tarjetas que salen bajo la cabecera de la portada. Se ven las 9 primeras; el resto, al pulsar «Ver todos».",
    lectura: API_ENDPOINTS.PACKS_PORTADA,
    guardar: `${API_ENDPOINTS.EDITOR_ORDEN}/packs`,
    visibles: 9,
  },
  {
    clave: "aplicaciones",
    nombre: "Aplicaciones",
    ayuda: "La sección «Aplicaciones» de la portada, en este orden.",
    lectura: API_ENDPOINTS.APLICACIONES,
    guardar: `${API_ENDPOINTS.EDITOR_ORDEN}/aplicaciones`,
  },
  {
    clave: "destacados",
    nombre: "Destacados del menú «Soluciones»",
    ayuda: "Los packs que salen destacados al abrir «Soluciones» en el menú de la web. Se añaden, se quitan y se ordenan.",
    lectura: `${API_ENDPOINTS.HIGLIGHTEDPACKS}?maxItems=200`,
    guardar: API_ENDPOINTS.EDITOR_DESTACADOS,
    puedeQuitar: true,
  },
];

const LISTAS_VACIAS: Record<ClaveSeccion, Elemento[]> = { packs: [], aplicaciones: [], destacados: [] };
const SIN_CAMBIOS: Record<ClaveSeccion, boolean> = { packs: false, aplicaciones: false, destacados: false };

const aElemento = (fila: FilaApi): Elemento => ({ id: Number(fila.id_pack ?? fila.id_app), nombre: fila.description });

const mover = (lista: Elemento[], desde: number, hasta: number): Elemento[] => {
  const copia = [...lista];
  const [elemento] = copia.splice(desde, 1);
  copia.splice(hasta, 0, elemento);
  return copia;
};

const claseBotonIcono =
  "grid h-9 w-9 place-items-center rounded-[10px] border border-border bg-surface text-text-primary hover:bg-surface-hover cursor-pointer disabled:cursor-default disabled:opacity-30";

export default function PortadaPage() {
  const [actual, setActual] = useState<ClaveSeccion>("packs");
  const [listas, setListas] = useState(LISTAS_VACIAS);
  const [cambiadas, setCambiadas] = useState(SIN_CAMBIOS);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [arrastrado, setArrastrado] = useState<number | null>(null);
  const [nuevo, setNuevo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;

    Promise.all(
      SECCIONES.map(async (seccion) => {
        const res = await fetch(seccion.lectura);
        if (!res.ok) throw new Error(await describeApiError(res, `No se pudo cargar «${seccion.nombre}»`));
        return [seccion.clave, ((await res.json()) as FilaApi[]).map(aElemento)] as const;
      })
    )
      .then((resultado) => {
        if (!cancelled) setListas(Object.fromEntries(resultado) as Record<ClaveSeccion, Elemento[]>);
      })
      .catch((e) => {
        if (!cancelled) setErrorCarga(e instanceof Error ? e.message : "No se pudo cargar la portada.");
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, []);

  // Avisa antes de cerrar la pestaña con cambios sin guardar.
  const hayCambios = Object.values(cambiadas).some(Boolean);
  useEffect(() => {
    if (!hayCambios) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [hayCambios]);

  const seccion = SECCIONES.find((s) => s.clave === actual) ?? SECCIONES[0];
  const lista = listas[actual];

  const cambiar = (nuevaLista: Elemento[]) => {
    setListas((prev) => ({ ...prev, [actual]: nuevaLista }));
    setCambiadas((prev) => ({ ...prev, [actual]: true }));
    setMensaje(null);
  };

  const sobre = (e: DragEvent<HTMLLIElement>, posicion: number) => {
    e.preventDefault();
    if (arrastrado === null || arrastrado === posicion) return;
    cambiar(mover(lista, arrastrado, posicion));
    setArrastrado(posicion);
  };

  const anadir = () => {
    const pack = listas.packs.find((p) => p.id === Number(nuevo));
    if (!pack) return;
    cambiar([...lista, pack]);
    setNuevo("");
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      const res = await fetch(seccion.guardar, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ ids: lista.map((elemento) => elemento.id) }),
      });
      if (!res.ok) {
        setMensaje({ tipo: "error", texto: await describeApiError(res, "No se pudo guardar") });
        return;
      }
      setCambiadas((prev) => ({ ...prev, [actual]: false }));
      setMensaje({ tipo: "ok", texto: "Guardado. La web lo enseña así en unos minutos." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    } finally {
      setGuardando(false);
    }
  };

  const estado = (clave: ClaveSeccion): string => {
    const total = listas[clave].length;
    if (clave === "packs") return `${total} soluciones · se ven ${Math.min(9, total)}`;
    if (clave === "aplicaciones") return `${total} aplicaciones`;
    return total ? `${total} en el menú` : "Vacío: el menú sale sin destacados";
  };

  const nota = (posicion: number): string => {
    if (actual === "destacados") return "Sale en el menú";
    if (seccion.visibles && posicion >= seccion.visibles) return "Sale al pulsar «Ver todos»";
    return "Se ve en la portada";
  };

  const libres = listas.packs.filter((pack) => !listas.destacados.some((d) => d.id === pack.id));

  return (
    <>
      <Header title="Portada y destacados" subtitle="Elige qué sale y en qué orden" />

      <main className="p-4 md:p-8">
        <div className="mx-auto grid max-w-[1280px] gap-6 lg:grid-cols-[320px_1fr]">
          {errorCarga && (
            <p role="alert" className="rounded-[10px] border-l-4 border-danger bg-[#fce8ef] px-4 py-3 text-[14px] font-bold lg:col-span-2">
              {errorCarga}
            </p>
          )}

          <nav aria-label="Secciones" className="flex flex-col gap-2">
            <h2 className="mb-1 text-[13px] font-bold text-text-secondary">La portada, de arriba abajo</h2>
            {SECCIONES.map((s) => (
              <button
                key={s.clave}
                type="button"
                aria-current={s.clave === actual ? "true" : undefined}
                onClick={() => {
                  setActual(s.clave);
                  setMensaje(null);
                }}
                className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left cursor-pointer ${
                  s.clave === actual ? "border border-text-primary bg-surface-hover" : "border border-border bg-surface hover:bg-surface-hover"
                }`}
              >
                <span className="flex flex-col">
                  <span className="text-[14px] font-extrabold">{s.nombre}</span>
                  <span className="text-[12px] text-text-muted">{cambiadas[s.clave] ? "Sin guardar" : estado(s.clave)}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 flex-none rounded-full ${cambiadas[s.clave] ? "bg-[#EF8AAB]" : "bg-[#64D8CC]"}`}
                />
              </button>
            ))}
          </nav>

          <section className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-surface p-5 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="text-[20px] font-extrabold">{seccion.nombre}</h2>
                <p className="max-w-[640px] text-[13px] text-text-secondary">{seccion.ayuda}</p>
              </div>
              <button
                type="button"
                onClick={guardar}
                disabled={guardando || !cambiadas[actual]}
                className="h-[42px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:cursor-default disabled:opacity-50"
              >
                {guardando ? "Guardando…" : "Guardar orden"}
              </button>
            </div>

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

            <p className="text-[12px] text-text-muted">Arrastra por el asa o usa las flechas para cambiar el orden.</p>

            <ol className="flex flex-col gap-2">
              {lista.map((elemento, posicion) => (
                <li
                  key={elemento.id}
                  draggable
                  onDragStart={() => setArrastrado(posicion)}
                  onDragOver={(e) => sobre(e, posicion)}
                  onDragEnd={() => setArrastrado(null)}
                  className={`flex min-h-[60px] items-center gap-3 rounded-[10px] border px-3 py-2 ${
                    arrastrado === posicion ? "border-accent bg-surface-hover" : "border-border bg-surface"
                  } ${seccion.visibles && posicion === seccion.visibles ? "mt-4" : ""}`}
                >
                  <GripVertical size={18} className="flex-none cursor-grab text-text-muted" aria-hidden="true" />
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-surface-alt text-[13px] font-extrabold">
                    {posicion + 1}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[14px] font-bold">{elemento.nombre}</span>
                    <span className="text-[12px] text-text-muted">{nota(posicion)}</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Subir «${elemento.nombre}»`}
                    disabled={posicion === 0}
                    onClick={() => cambiar(mover(lista, posicion, posicion - 1))}
                    className={claseBotonIcono}
                  >
                    <ArrowUp size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Bajar «${elemento.nombre}»`}
                    disabled={posicion === lista.length - 1}
                    onClick={() => cambiar(mover(lista, posicion, posicion + 1))}
                    className={claseBotonIcono}
                  >
                    <ArrowDown size={16} aria-hidden="true" />
                  </button>
                  {seccion.puedeQuitar && (
                    <button
                      type="button"
                      onClick={() => cambiar(lista.filter((_, i) => i !== posicion))}
                      className="flex h-9 items-center gap-1 rounded-[10px] border border-border bg-surface px-3 text-[13px] font-bold hover:bg-surface-hover cursor-pointer"
                    >
                      <X size={14} aria-hidden="true" /> Quitar
                    </button>
                  )}
                </li>
              ))}
              {!lista.length && !errorCarga && (
                <li className="rounded-[10px] border border-dashed border-border bg-surface-alt px-3 py-6 text-center text-[13px] text-text-muted">
                  Nada todavía.
                </li>
              )}
            </ol>

            {seccion.puedeQuitar && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <select
                  aria-label="Pack para añadir"
                  value={nuevo}
                  onChange={(e) => setNuevo(e.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px]"
                >
                  <option value="">Elige un pack para añadirlo…</option>
                  {libres.map((pack) => (
                    <option key={pack.id} value={pack.id}>
                      {pack.nombre}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={anadir}
                  disabled={!nuevo}
                  className="h-10 rounded-[10px] border border-accent bg-surface px-4 text-[14px] font-extrabold hover:bg-surface-hover cursor-pointer disabled:cursor-default disabled:opacity-50"
                >
                  Añadir
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
