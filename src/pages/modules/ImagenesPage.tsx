import { useEffect, useRef, useState, type DragEvent } from "react";
import { FileText, Upload } from "lucide-react";
import Header from "../../components/layout/Header";
import API_ENDPOINTS from "../../config/api";
import type { Fichero } from "../../types";
import { authHeaders } from "../../auth/session";
import { describeApiError } from "../../components/shared/apiError";
import { TIPOS_ADMITIDOS, formatearTamano, subirFichero } from "../../components/shared/subirFichero";

// Filtros de la biblioteca: el tipo se pide a la API; «Sin descripción» se filtra aquí.
const FILTROS: { clave: string; titulo: string }[] = [
  { clave: "", titulo: "Todo" },
  { clave: "imagen", titulo: "Imágenes" },
  { clave: "pdf", titulo: "PDF" },
  { clave: "sin-alt", titulo: "Sin descripción" },
];

const esPdf = (fichero: Fichero): boolean => fichero.tipo === "application/pdf";

export default function ImagenesPage() {
  const [ficheros, setFicheros] = useState<Fichero[]>([]);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [elegido, setElegido] = useState<Fichero | null>(null);
  const [alt, setAlt] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const selectorRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;
    const params = new URLSearchParams();
    if (busqueda.trim()) params.set("q", busqueda.trim());
    if (filtro === "imagen" || filtro === "pdf") params.set("tipo", filtro);

    // Espera a que se deje de escribir para no pedir la lista en cada tecla.
    const espera = window.setTimeout(() => {
      fetch(`${API_ENDPOINTS.EDITOR_FICHEROS}?${params.toString()}`, { headers: authHeaders() })
        .then(async (res) => {
          if (!res.ok) {
            const texto = await describeApiError(res, "No se pudo cargar la biblioteca");
            if (!cancelled) setErrorLista(texto);
            return;
          }
          const data = (await res.json()) as Fichero[];
          if (!cancelled) {
            setFicheros(data);
            setErrorLista(null);
          }
        })
        .catch(() => {
          if (!cancelled) setErrorLista("No se pudo cargar la biblioteca.");
        });
    }, 250);

    // Limpieza del efecto.
    return () => {
      cancelled = true;
      window.clearTimeout(espera);
    };
  }, [busqueda, filtro, reloadKey]);

  const elegir = (fichero: Fichero) => {
    setElegido(fichero);
    setAlt(fichero.alt ?? "");
    setMensaje(null);
  };

  const subir = async (lista: FileList | null) => {
    if (!lista?.length) return;
    setSubiendo(true);
    setMensaje(null);

    const errores: string[] = [];
    let ultimo: Fichero | null = null;
    for (const fichero of Array.from(lista)) {
      try {
        ultimo = await subirFichero(fichero);
      } catch (e) {
        errores.push(e instanceof Error ? e.message : `No se pudo subir «${fichero.name}».`);
      }
    }

    setSubiendo(false);
    setReloadKey((prev) => prev + 1);
    if (ultimo) elegir(ultimo);
    setMensaje(
      errores.length
        ? { tipo: "error", texto: errores.join(" ") }
        : { tipo: "ok", texto: "Subido. Escribe la descripción para quien no ve la imagen." }
    );
    if (selectorRef.current) selectorRef.current.value = "";
  };

  const soltar = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setArrastrando(false);
    subir(e.dataTransfer.files);
  };

  const guardarAlt = async () => {
    if (!elegido) return;
    try {
      const res = await fetch(`${API_ENDPOINTS.EDITOR_FICHEROS}/${elegido.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ alt }),
      });
      if (!res.ok) {
        setMensaje({ tipo: "error", texto: await describeApiError(res, "No se pudo guardar la descripción") });
        return;
      }
      const cambiado = { ...elegido, alt: alt.trim() || null };
      setElegido(cambiado);
      setFicheros((prev) => prev.map((fichero) => (fichero.id === cambiado.id ? cambiado : fichero)));
      setMensaje({ tipo: "ok", texto: "Descripción guardada." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    }
  };

  const copiarDireccion = async () => {
    if (!elegido) return;
    try {
      await navigator.clipboard.writeText(elegido.url);
      setMensaje({ tipo: "ok", texto: "Dirección copiada." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo copiar. Selecciona la dirección y cópiala a mano." });
    }
  };

  const visibles = filtro === "sin-alt" ? ficheros.filter((fichero) => !fichero.alt) : ficheros;

  return (
    <>
      <Header title="Imágenes y PDF" subtitle="Se sube una vez y se usa donde haga falta" />

      <main className="p-4 md:p-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4">
          {mensaje && (
            <div
              role="status"
              className={`rounded-[10px] border-l-4 px-4 py-3 text-[14px] font-bold text-text-primary ${
                mensaje.tipo === "ok" ? "border-[#64D8CC] bg-[#e0f7f5]" : "border-danger bg-[#fce8ef]"
              }`}
            >
              {mensaje.texto}
            </div>
          )}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setArrastrando(true);
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={soltar}
            className={`flex min-h-[84px] flex-wrap items-center justify-center gap-3 rounded-[10px] border-2 border-dashed px-4 py-3 text-[14px] text-text-muted ${
              arrastrando ? "border-accent bg-[#ccf0f9]" : "border-border-dark bg-surface"
            }`}
          >
            <Upload size={22} aria-hidden="true" />
            <span>
              Arrastra aquí las fotos o los PDF. <b className="text-text-primary">JPG, PNG, WebP o PDF.</b> Las fotos grandes se reducen solas.
            </span>
            <button
              type="button"
              onClick={() => selectorRef.current?.click()}
              disabled={subiendo}
              className="h-[42px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
            >
              {subiendo ? "Subiendo…" : "Subir"}
            </button>
            <input ref={selectorRef} type="file" accept={TIPOS_ADMITIDOS} multiple hidden onChange={(e) => subir(e.target.files)} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              placeholder="Buscar por nombre o descripción"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="h-10 w-full max-w-[360px] rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] placeholder:text-[#999eb1]"
            />
            {FILTROS.map((opcion) => (
              <button
                key={opcion.clave}
                type="button"
                aria-pressed={filtro === opcion.clave}
                onClick={() => setFiltro(opcion.clave)}
                className={`h-9 rounded-full px-3.5 text-[13px] font-extrabold cursor-pointer ${
                  filtro === opcion.clave ? "border border-accent bg-accent text-white" : "border border-border-dark bg-surface"
                }`}
              >
                {opcion.titulo}
              </button>
            ))}
          </div>

          {errorLista ? (
            <div className="rounded-[10px] border-l-4 border-danger bg-[#fce8ef] px-4 py-3 text-[14px] font-bold text-text-primary">{errorLista}</div>
          ) : (
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
              <div className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3.5">
                {visibles.map((fichero) => (
                  <button
                    key={fichero.id}
                    type="button"
                    onClick={() => elegir(fichero)}
                    className={`flex min-w-0 flex-col gap-1.5 rounded-[10px] bg-surface p-2 text-left cursor-pointer ${
                      elegido?.id === fichero.id ? "shadow-[0_0_0_2px_#00B2E3]" : "shadow-[0_4px_16px_rgba(1,13,61,0.06)] hover:shadow-[0_0_0_1px_#010D3D]"
                    }`}
                  >
                    <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[7px] bg-surface-alt">
                      {esPdf(fichero) ? (
                        <FileText size={36} className="text-text-muted" aria-hidden="true" />
                      ) : (
                        <img src={fichero.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      )}
                      {!fichero.alt && (
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-[#fce8ef] px-2 py-0.5 text-[11px] font-extrabold">Sin descripción</span>
                      )}
                    </span>
                    <b className="truncate text-[13px]">{fichero.nombre}</b>
                    <span className="text-[12px] text-text-muted">
                      {formatearTamano(fichero.tamano)}
                      {fichero.ancho && fichero.alto ? ` · ${fichero.ancho} × ${fichero.alto}` : ""}
                    </span>
                  </button>
                ))}
                {!visibles.length && (
                  <p className="col-span-full rounded-[10px] bg-surface px-5 py-12 text-center text-[14px] text-text-muted">
                    {busqueda.trim() || filtro ? "No hay nada con ese filtro." : "Todavía no hay nada subido."}
                  </p>
                )}
              </div>

              {elegido && (
                <aside aria-label="Fichero elegido" className="flex w-full flex-col gap-4 rounded-[10px] bg-surface p-[18px] shadow-[0_4px_16px_rgba(1,13,61,0.06)] lg:w-[340px]">
                  <span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-[10px] bg-surface-alt">
                    {esPdf(elegido) ? (
                      <FileText size={48} className="text-text-muted" aria-hidden="true" />
                    ) : (
                      <img src={elegido.url} alt={elegido.alt ?? ""} className="h-full w-full object-contain" />
                    )}
                  </span>

                  <label className="flex flex-col gap-1.5 text-[13px] font-bold">
                    <span>
                      Descripción para quien no ve {esPdf(elegido) ? "el documento" : "la foto"} <span className="text-danger">*</span>
                    </span>
                    <textarea
                      rows={2}
                      value={alt}
                      onChange={(e) => setAlt(e.target.value)}
                      placeholder="Por ejemplo: «Los tres directivos, en la jornada de Jaén»"
                      className={`rounded-[7px] border px-2.5 py-2 text-[14px] font-normal ${elegido.alt ? "border-border-dark" : "border-danger bg-[#fce8ef]"}`}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={guardarAlt}
                    disabled={alt.trim() === (elegido.alt ?? "")}
                    className="h-[38px] rounded-[10px] bg-accent text-[13px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-50"
                  >
                    Guardar descripción
                  </button>

                  <dl className="flex flex-col gap-1.5 text-[13px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-text-muted">Nombre</dt>
                      <dd className="truncate font-bold">{elegido.nombre}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-text-muted">Tamaño</dt>
                      <dd className="font-bold">
                        {formatearTamano(elegido.tamano)}
                        {elegido.ancho && elegido.alto ? ` · ${elegido.ancho} × ${elegido.alto}` : ""}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-text-muted">Subido</dt>
                      <dd className="font-bold">{new Date(elegido.fecha_subida).toLocaleDateString("es-ES")}</dd>
                    </div>
                  </dl>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={copiarDireccion}
                      className="h-[38px] flex-1 rounded-[10px] border border-accent bg-surface text-[13px] font-extrabold hover:bg-surface-hover cursor-pointer"
                    >
                      Copiar dirección
                    </button>
                    <a
                      href={elegido.url}
                      target="_blank"
                      rel="noreferrer"
                      className="grid h-[38px] flex-1 place-items-center rounded-[10px] border border-border-dark text-[13px] font-extrabold text-text-secondary hover:bg-surface-hover"
                    >
                      Abrir
                    </a>
                  </div>
                </aside>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
