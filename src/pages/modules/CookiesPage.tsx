import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import Header from "../../components/layout/Header";
import API_ENDPOINTS from "../../config/api";
import type { CookieWeb, TecnologiaCookies } from "../../types";
import { CATEGORIAS_COOKIE } from "../../types";
import { authHeaders, esAdministrador } from "../../auth/session";
import { describeApiError } from "../../components/shared/apiError";

const NUEVA: TecnologiaCookies = { nombre: "", uso: "", link_uso: "", compartir_datos: "", link_compartir_datos: "", cookies: [] };
const COOKIE_VACIA: CookieWeb = { nombre: "", link_nombre: "", caducidad: "", funcion: "", categoria: "Functional" };

const claseCampo = "h-10 w-full rounded-[7px] border border-border-dark bg-surface px-3 text-[14px]";
const claseEtiqueta = "flex flex-col gap-1.5 text-[13px] font-bold text-text-secondary";

export default function CookiesPage() {
  const [tecnologias, setTecnologias] = useState<TecnologiaCookies[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [elegida, setElegida] = useState<TecnologiaCookies | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;
    fetch(API_ENDPOINTS.COOKIES_EDITOR, { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) throw new Error(await describeApiError(res, "No se pudo cargar la política de cookies"));
        const data = (await res.json()) as TecnologiaCookies[];
        if (!cancelled) setTecnologias(data);
      })
      .catch((e) => {
        if (!cancelled) setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo cargar." });
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const cambiar = (campo: keyof Omit<TecnologiaCookies, "cookies" | "id_tecnologia">, valor: string) => {
    setElegida((prev) => (prev ? { ...prev, [campo]: valor } : prev));
  };

  const cambiarCookie = (posicion: number, campo: keyof CookieWeb, valor: string) => {
    setElegida((prev) =>
      prev ? { ...prev, cookies: prev.cookies.map((cookie, i) => (i === posicion ? { ...cookie, [campo]: valor } : cookie)) } : prev
    );
  };

  const guardar = async () => {
    if (!elegida) return;
    setGuardando(true);
    try {
      const nueva = elegida.id_tecnologia === undefined;
      const res = await fetch(nueva ? API_ENDPOINTS.COOKIES_EDITOR : `${API_ENDPOINTS.COOKIES_EDITOR}/${elegida.id_tecnologia}`, {
        method: nueva ? "POST" : "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(elegida),
      });
      if (!res.ok) {
        setMensaje({ tipo: "error", texto: await describeApiError(res, "No se pudo guardar") });
        return;
      }
      if (nueva) {
        const { id_tecnologia } = (await res.json()) as { id_tecnologia: number };
        setElegida({ ...elegida, id_tecnologia });
      }
      setReloadKey((prev) => prev + 1);
      setMensaje({ tipo: "ok", texto: "Guardado. La política de cookies de la web ya lo enseña." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    if (!elegida?.id_tecnologia || !window.confirm(`Vas a eliminar «${elegida.nombre}» y sus cookies. ¿Continuar?`)) return;
    try {
      const res = await fetch(`${API_ENDPOINTS.COOKIES_EDITOR}/${elegida.id_tecnologia}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) {
        setMensaje({ tipo: "error", texto: await describeApiError(res, "No se pudo eliminar") });
        return;
      }
      setElegida(null);
      setReloadKey((prev) => prev + 1);
      setMensaje({ tipo: "ok", texto: "Eliminada." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    }
  };

  return (
    <>
      <Header title="Cookies" subtitle="La tabla de la política de cookies de la web" />

      <main className="p-4 md:p-8">
        <div className="mx-auto grid max-w-[1280px] gap-6 lg:grid-cols-[280px_1fr]">
          <nav aria-label="Tecnologías" className="flex flex-col gap-2">
            {tecnologias.map((tecnologia) => (
              <button
                key={tecnologia.id_tecnologia}
                type="button"
                aria-current={tecnologia.id_tecnologia === elegida?.id_tecnologia ? "true" : undefined}
                onClick={() => {
                  setElegida(tecnologia);
                  setMensaje(null);
                }}
                className={`flex min-h-[52px] flex-col justify-center rounded-[10px] px-3 py-2 text-left cursor-pointer ${
                  tecnologia.id_tecnologia === elegida?.id_tecnologia
                    ? "border border-text-primary bg-surface-hover"
                    : "border border-border bg-surface hover:bg-surface-hover"
                }`}
              >
                <span className="text-[14px] font-extrabold">{tecnologia.nombre}</span>
                <span className="text-[12px] text-text-muted">
                  {tecnologia.cookies.length === 1 ? "1 cookie" : `${tecnologia.cookies.length} cookies`}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setElegida(NUEVA);
                setMensaje(null);
              }}
              className="flex h-10 items-center justify-center gap-1 rounded-[10px] border border-accent bg-surface text-[14px] font-extrabold hover:bg-surface-hover cursor-pointer"
            >
              <Plus size={16} aria-hidden="true" /> Nueva tecnología
            </button>
          </nav>

          <section className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-surface p-5 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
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

            {!elegida ? (
              <p className="py-10 text-center text-[14px] text-text-muted">
                Elige una tecnología de la lista. Cada una es un servicio de la web (YouTube, Google Analytics…) con las cookies que pone.
              </p>
            ) : (
              <>
                <h2 className="text-[20px] font-extrabold">{elegida.nombre || "Nueva tecnología"}</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className={claseEtiqueta}>
                    Nombre
                    <input className={claseCampo} value={elegida.nombre} onChange={(e) => cambiar("nombre", e.target.value)} />
                  </label>
                  <label className={claseEtiqueta}>
                    Para qué se usa
                    <input className={claseCampo} value={elegida.uso ?? ""} onChange={(e) => cambiar("uso", e.target.value)} />
                  </label>
                  <label className={claseEtiqueta}>
                    Enlace de su política
                    <input className={claseCampo} value={elegida.link_uso ?? ""} onChange={(e) => cambiar("link_uso", e.target.value)} placeholder="https://" />
                  </label>
                  <label className={claseEtiqueta}>
                    Con quién comparte los datos
                    <input className={claseCampo} value={elegida.compartir_datos ?? ""} onChange={(e) => cambiar("compartir_datos", e.target.value)} />
                  </label>
                  <label className={`${claseEtiqueta} md:col-span-2`}>
                    Enlace sobre los datos compartidos
                    <input
                      className={claseCampo}
                      value={elegida.link_compartir_datos ?? ""}
                      onChange={(e) => cambiar("link_compartir_datos", e.target.value)}
                      placeholder="https://"
                    />
                  </label>
                </div>

                <h3 className="text-[15px] font-extrabold">Cookies</h3>
                <ul className="flex flex-col gap-3">
                  {elegida.cookies.map((cookie, posicion) => (
                    <li key={posicion} className="grid gap-2 rounded-[10px] border border-border p-3 md:grid-cols-[1fr_1fr_230px_auto]">
                      <input aria-label="Nombre de la cookie" placeholder="Nombre" className={claseCampo} value={cookie.nombre} onChange={(e) => cambiarCookie(posicion, "nombre", e.target.value)} />
                      <input aria-label="Caducidad" placeholder="Caducidad (ej.: 1 año)" className={claseCampo} value={cookie.caducidad ?? ""} onChange={(e) => cambiarCookie(posicion, "caducidad", e.target.value)} />
                      <select aria-label="Categoría" className={claseCampo} value={cookie.categoria} onChange={(e) => cambiarCookie(posicion, "categoria", e.target.value)}>
                        {CATEGORIAS_COOKIE.map((categoria) => (
                          <option key={categoria} value={categoria}>
                            {categoria}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setElegida({ ...elegida, cookies: elegida.cookies.filter((_, i) => i !== posicion) })}
                        className="flex h-10 items-center justify-center gap-1 rounded-[10px] px-3 text-[13px] font-bold text-text-muted hover:bg-surface-hover cursor-pointer"
                      >
                        <X size={14} aria-hidden="true" /> Quitar
                      </button>
                      <input aria-label="Para qué sirve" placeholder="Para qué sirve" className={`${claseCampo} md:col-span-2`} value={cookie.funcion ?? ""} onChange={(e) => cambiarCookie(posicion, "funcion", e.target.value)} />
                      <input aria-label="Enlace con más información" placeholder="Enlace con más información (https://)" className={`${claseCampo} md:col-span-2`} value={cookie.link_nombre ?? ""} onChange={(e) => cambiarCookie(posicion, "link_nombre", e.target.value)} />
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setElegida({ ...elegida, cookies: [...elegida.cookies, COOKIE_VACIA] })}
                  className="flex h-10 w-fit items-center gap-1 rounded-[10px] border border-border bg-surface px-4 text-[14px] font-bold hover:bg-surface-hover cursor-pointer"
                >
                  <Plus size={16} aria-hidden="true" /> Añadir cookie
                </button>

                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={guardar}
                    disabled={guardando}
                    className="h-[42px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
                  >
                    {guardando ? "Guardando…" : "Guardar"}
                  </button>
                  {elegida.id_tecnologia !== undefined && esAdministrador() && (
                    <button type="button" onClick={eliminar} className="h-[42px] rounded-[10px] px-4 text-[14px] font-bold text-danger hover:bg-surface-hover cursor-pointer">
                      Eliminar tecnología
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
