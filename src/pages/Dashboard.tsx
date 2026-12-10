import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/layout/Header";
import API_ENDPOINTS from "../config/api";
import { authHeaders } from "../auth/session";
import type { Actualidad, Aplicacion, Cliente, Consultoria, Evento, Pack } from "../types";
import type { Lead, LeadsPagina } from "../types/lead";

const ROSA = "bg-[#fce8ef]";
const MALVA = "bg-[#f5ecf8]";
const AZUL = "bg-[#ccf0f9]";

type Hueco = {
  clave: string;
  n: number;
  fondo: string;
  titulo: string;
  detalle: string;
  accion: string;
  to: string;
};

type Revision = {
  huecos: Hueco[];
  sinRevisar: string[];
  hayEventos: boolean | null;
  contactos: Lead[] | null;
};

const vacio = (valor: unknown) => typeof valor !== "string" || valor.trim() === "";

const listaDe = <T,>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object" && Array.isArray((payload as { data?: unknown }).data)) {
    return (payload as { data: T[] }).data;
  }
  return [];
};

async function pedir<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: authHeaders() });
  if (!res.ok) throw new Error(url);
  return res.json() as Promise<T>;
}

// Nombres para el detalle: los tres primeros y cuántos más.
const nombres = (lista: string[]) =>
  lista.length <= 3 ? lista.join(", ") : `${lista.slice(0, 3).join(", ")} y ${lista.length - 3} más`;

const tieneCabecera = (contenidos: unknown): boolean => {
  let bloques = contenidos;
  if (typeof bloques === "string") {
    try {
      bloques = JSON.parse(bloques);
    } catch {
      return false;
    }
  }
  return Array.isArray(bloques) && bloques.some((b) => (b as { tipo?: unknown })?.tipo === "HeroSection");
};

// Iconos que se repiten: cada grupo de dos o más con el mismo fichero.
const iconosRepetidos = (filas: { description: string; uriIcon: string }[]) => {
  const grupos = new Map<string, string[]>();
  filas.forEach((fila) => {
    if (vacio(fila.uriIcon)) return;
    grupos.set(fila.uriIcon, [...(grupos.get(fila.uriIcon) ?? []), fila.description]);
  });
  return [...grupos.values()].filter((g) => g.length > 1).flat();
};

const hueco = (lista: string[], datos: Omit<Hueco, "n" | "detalle"> & { detalle: (n: string) => string }): Hueco[] =>
  lista.length === 0 ? [] : [{ ...datos, n: lista.length, detalle: datos.detalle(nombres(lista)) }];

async function revisarWeb(): Promise<Revision> {
  const sinRevisar: string[] = [];
  const intentar = async <T,>(nombre: string, paso: () => Promise<T>): Promise<T | null> => {
    try {
      return await paso();
    } catch {
      sinRevisar.push(nombre);
      return null;
    }
  };

  const [packs, noticias, aplicaciones, consultorias, clientes, eventos, contactos] = await Promise.all([
    intentar("packs", async () => listaDe<Pack>(await pedir(API_ENDPOINTS.PACKS_EDITOR_READ))),
    intentar("noticias", async () => listaDe<Actualidad>(await pedir(API_ENDPOINTS.ACTUALIDAD))),
    intentar("aplicaciones", async () => {
      const lista = listaDe<Aplicacion>(await pedir(API_ENDPOINTS.APLICACIONES));
      return Promise.all(lista.map((a) => pedir<Aplicacion>(`${API_ENDPOINTS.APLICACIONES}/${a.id_app}`)));
    }),
    intentar("consultorías", async () => {
      const lista = listaDe<Consultoria>(await pedir(API_ENDPOINTS.CONSULTORIA));
      return Promise.all(lista.map((c) => pedir<Consultoria>(`${API_ENDPOINTS.CONSULTORIA_EDITOR_READ}/${c.id_consultoria}`)));
    }),
    intentar("clientes", async () => listaDe<Cliente>(await pedir(`${API_ENDPOINTS.CLIENTES}?maxItems=1000`))),
    intentar("eventos", async () => listaDe<Evento>(await pedir(API_ENDPOINTS.EVENTOS_EDITOR_READ))),
    intentar("contactos web", async () => (await pedir<LeadsPagina>(`${API_ENDPOINTS.LEADS_EDITOR_READ}?page=1&maxItems=3`)).leads),
  ]);

  const huecos: Hueco[] = [
    ...hueco((packs ?? []).filter((p) => vacio(p.multimediaUri)).map((p) => p.description), {
      clave: "packs-video", fondo: ROSA, titulo: "Packs sin vídeo ni imagen", accion: "Poner vídeos", to: "/packs",
      detalle: (n) => `${n}. La ficha se ve con el hueco vacío.`,
    }),
    ...hueco((packs ?? []).filter((p) => vacio(p.uriIcon)).map((p) => p.description), {
      clave: "packs-icono", fondo: ROSA, titulo: "Packs sin icono", accion: "Poner iconos", to: "/packs",
      detalle: (n) => `${n}. La web no tiene icono de respaldo y se ve roto.`,
    }),
    ...hueco(
      (noticias ?? [])
        .filter((a) => /lorem ipsum/i.test(`${a.title} ${a.content} ${a.cuerpo_html ?? ""}`))
        .map((a) => a.title),
      {
        clave: "noticias-relleno", fondo: ROSA, titulo: "Noticias con texto de relleno", accion: "Revisar", to: "/actualidad",
        detalle: (n) => `«Lorem ipsum» publicado en Actualidad: ${n}.`,
      }
    ),
    ...hueco((aplicaciones ?? []).filter((a) => !tieneCabecera(a.contenidos)).map((a) => a.description), {
      clave: "apps-cabecera", fondo: MALVA, titulo: "Aplicaciones sin titular principal", accion: "Añadir titular", to: "/aplicaciones",
      detalle: (n) => `${n}. Les falta el bloque de cabecera: Google no sabe de qué tratan.`,
    }),
    ...hueco((consultorias ?? []).filter((c) => !tieneCabecera(c.contenidos)).map((c) => c.description), {
      clave: "consultorias-cabecera", fondo: MALVA, titulo: "Consultorías sin titular principal", accion: "Añadir titular", to: "/consultorias",
      detalle: (n) => `${n}. Les falta el bloque de cabecera.`,
    }),
    ...hueco(iconosRepetidos(consultorias ?? []), {
      clave: "consultorias-icono", fondo: MALVA, titulo: "Consultorías con el mismo dibujo", accion: "Cambiar iconos", to: "/consultorias",
      detalle: (n) => `${n}. En la portada y en el menú se ven iguales.`,
    }),
    ...hueco(iconosRepetidos(aplicaciones ?? []), {
      clave: "apps-icono", fondo: MALVA, titulo: "Aplicaciones con el mismo dibujo", accion: "Cambiar iconos", to: "/aplicaciones",
      detalle: (n) => `${n}. En la portada se ven iguales.`,
    }),
    ...hueco((clientes ?? []).filter((c) => /localhost|127\.0\.0\.1/i.test(c.url ?? "")).map((c) => c.description), {
      clave: "clientes-web", fondo: AZUL, titulo: "Clientes sin su web", accion: "Poner su web", to: "/clientes",
      detalle: (n) => `${n}. Su logo no lleva a ninguna parte.`,
    }),
    ...hueco((clientes ?? []).filter((c) => vacio(c.logo)).map((c) => c.description), {
      clave: "clientes-logo", fondo: AZUL, titulo: "Clientes sin logo", accion: "Subir logos", to: "/clientes",
      detalle: (n) => `${n}. En el carrusel sale un hueco.`,
    }),
  ];

  const hoy = new Date().toISOString().slice(0, 10);
  const hayEventos = eventos === null ? null : eventos.some((e) => String(e.fecha ?? "").slice(0, 10) >= hoy);

  return { huecos, sinRevisar, hayEventos, contactos };
}

const saludo = () => {
  const hora = new Date().getHours();
  if (hora < 14) return "Buenos días";
  if (hora < 21) return "Buenas tardes";
  return "Buenas noches";
};

const cuando = (valor: string) => {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
};

const TARJETA = "bg-surface rounded-[10px] shadow-[0_4px_16px_rgba(1,13,61,0.06)]";
const BOTON_SECUNDARIO = "shrink-0 inline-flex items-center h-9 px-3.5 rounded-[10px] border border-border-dark text-[13px] font-extrabold whitespace-nowrap hover:bg-surface-hover transition-colors";

export default function Dashboard() {
  const [revision, setRevision] = useState<Revision | null>(null);

  useEffect(() => {
    let cancelled = false;
    revisarWeb().then((r) => {
      if (!cancelled) setRevision(r);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const total = revision?.huecos.reduce((suma, h) => suma + h.n, 0) ?? 0;

  return (
    <>
      <Header title="Inicio" />
      <div className="p-4 md:p-10 flex flex-col gap-6 max-w-[1280px]">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[32px] font-black tracking-[-0.02em] leading-tight">{saludo()}</h2>
          <p className="text-[16px] text-text-muted">
            {revision === null && "Revisando la web…"}
            {revision !== null && total === 0 && "No hay huecos que se arreglen desde aquí."}
            {revision !== null && total > 0 && (
              <>
                La web tiene <b className="text-text-primary">{total === 1 ? "1 hueco" : `${total} huecos`}</b> que se arreglan desde aquí. Empieza por los de arriba.
              </>
            )}
          </p>
        </div>

        <div className="grid gap-5 items-start lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
          <section aria-labelledby="t-huecos" className={`${TARJETA} min-w-0 px-4 sm:px-6 py-5`}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3 gap-y-1 pb-2">
              <h3 id="t-huecos" className="text-[20px] font-extrabold">Lo que falta en la web</h3>
              <span className="text-[13px] text-text-muted">Se revisa al abrir esta página</span>
            </div>

            {revision === null && <p className="py-4 border-t border-border text-[14px] text-text-muted">Revisando packs, noticias, aplicaciones, consultorías y clientes…</p>}

            {revision !== null && revision.huecos.length === 0 && (
              <p className="py-4 border-t border-border text-[14px]">Todo en orden en lo que se revisa aquí.</p>
            )}

            {revision?.huecos.map((h) => (
              <div key={h.clave} className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 py-3.5 border-t border-border">
                <span aria-hidden="true" className={`shrink-0 grid place-items-center w-[38px] h-[38px] rounded-[10px] ${h.fondo} font-black text-[15px]`}>{h.n}</span>
                <div className="flex-1 min-w-[200px] flex flex-col gap-0.5">
                  <b className="text-[15px]">{h.titulo}</b>
                  <span className="text-[13px] text-text-muted">{h.detalle}</span>
                </div>
                <Link to={h.to} className={`${BOTON_SECUNDARIO} ml-[52px] sm:ml-0`}>{h.accion}</Link>
              </div>
            ))}

            {revision !== null && revision.sinRevisar.length > 0 && (
              <p className="pt-3 border-t border-border text-[13px] text-text-muted">
                No se ha podido revisar: {revision.sinRevisar.join(", ")}.
              </p>
            )}
          </section>

          <div className="min-w-0 flex flex-col gap-5">
            <section aria-labelledby="t-eventos" className={`${TARJETA} px-5 py-5 flex flex-col gap-2.5`}>
              <h3 id="t-eventos" className="text-[17px] font-extrabold">Próximos eventos</h3>
              {revision === null && <span className="text-[14px] text-text-muted">Revisando…</span>}
              {revision?.hayEventos === null && <span className="text-[14px] text-text-muted">No se han podido leer los eventos.</span>}
              {revision?.hayEventos === true && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[14px]">Hay eventos con fecha por venir.</span>
                  <Link to="/eventos" className={BOTON_SECUNDARIO}>Ver eventos</Link>
                </div>
              )}
              {revision?.hayEventos === false && (
                <div className="flex flex-col items-start gap-2.5 p-4 border border-dashed border-border-dark rounded-[10px]">
                  <span className="text-[14px]">No hay ningún evento con fecha por venir.</span>
                  <Link to="/eventos" className="inline-flex items-center h-9 px-3.5 rounded-[10px] bg-accent text-white text-[13px] font-extrabold hover:brightness-[1.18]">
                    + Añadir evento
                  </Link>
                </div>
              )}
            </section>

            {revision?.contactos && (
              <section aria-labelledby="t-contactos" className={`${TARJETA} px-5 py-5 flex flex-col gap-3`}>
                <div className="flex justify-between items-baseline">
                  <h3 id="t-contactos" className="text-[17px] font-extrabold">Últimos contactos web</h3>
                  <Link to="/contactos-web" className="text-[13px] font-bold hover:text-[#0b7fa6]">Ver todos</Link>
                </div>
                {revision.contactos.length === 0 && <span className="text-[14px] text-text-muted">Todavía no ha llegado ninguno.</span>}
                {revision.contactos.map((c) => (
                  <div key={c.id} className="flex flex-col gap-0.5 pt-2.5 border-t border-border">
                    <div className="flex justify-between gap-2">
                      <b className="text-[14px] truncate">{`${c.nombre} ${c.apellidos}`.trim()}{c.empresa ? ` · ${c.empresa}` : ""}</b>
                      <span className="text-[12px] text-text-muted whitespace-nowrap">{cuando(c.fecha_envio)}</span>
                    </div>
                    <span className="text-[13px] text-text-muted truncate">{c.interes || c.origen_ruta}</span>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
