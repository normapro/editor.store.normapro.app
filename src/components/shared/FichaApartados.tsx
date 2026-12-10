import { useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import type { CampoEsquema, ContextoCampos } from "../../types/editor";
import CampoImagen from "../campos/CampoImagen";

// Ficha de solución o de pack escrita por apartados, en el orden en que los pinta la web.
// Los campos y lo que se guarda son los mismos del esquema de la pantalla; Editor sigue cargando y guardando.

export interface CampoFicha<T> {
  name: keyof T;
  estilo: "titular" | "subtitulo" | "titulo" | "texto";
  placeholder: string;
  etiqueta?: string;
  opcional?: boolean; // vacío no cuenta como «le falta algo»
}

export interface Apartado<T> {
  clave: string;
  nombre: string;
  campos: CampoFicha<T>[];
  video?: { uri: keyof T; tipo: keyof T };
  extra?: ReactNode;
  nota?: string;
  oscuro?: boolean;
}

interface FichaApartadosProps<T> {
  ctx: ContextoCampos<T>;
  apartados: Apartado<T>[];
  ajustes: Array<keyof T>;
  google: { titulo: string; descripcion: string; ruta: string; nota: string };
  donde: string[];
  extraAjustes?: ReactNode;
}

const ESTILOS: Record<CampoFicha<unknown>["estilo"], string> = {
  titular: "text-[32px] leading-[1.15] font-black",
  subtitulo: "text-[18px] leading-snug text-text-muted",
  titulo: "text-[22px] leading-snug font-extrabold",
  texto: "text-[15px] leading-relaxed",
};

const CAMPO_PAGINA = "w-full resize-none bg-transparent outline-none placeholder:text-[#999eb1] [field-sizing:content] disabled:opacity-60";
const CAMPO = "h-10 w-full rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] text-text-primary disabled:bg-surface-alt disabled:opacity-60";

const COLORES = { completo: "#64d8cc", falta: "#cca1dd", vacio: "#ef8aab", lista: "#ccced7" } as const;
const ESTADOS = { completo: "Completo", falta: "Le falta algo", vacio: "Vacío", lista: "Solo lista" } as const;

// Misma expresión que la web (store, actualidadUtils.ts): youtu.be, watch, embed y shorts.
const youtubeId = (url: string): string | null => {
  const match = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match ? match[1] : null;
};

function opciones<T>(campo: CampoEsquema<T> | undefined) {
  return (campo?.options ?? []).map((opcion) => (typeof opcion === "object" ? opcion : { label: opcion, value: opcion }));
}

export function FichaApartados<T>({ ctx, apartados, ajustes, google, donde, extraAjustes }: FichaApartadosProps<T>) {
  const [pestana, setPestana] = useState<"apartados" | "ajustes" | "google">("apartados");

  const estado = (apartado: Apartado<T>): keyof typeof COLORES => {
    const nombres = [...apartado.campos.filter((c) => !c.opcional).map((c) => c.name), ...(apartado.video ? [apartado.video.uri] : [])];
    if (nombres.length === 0) return "lista";
    const llenos = nombres.filter((name) => ctx.texto(name).trim().length > 0).length;
    if (llenos === 0) return "vacio";
    return llenos === nombres.length ? "completo" : "falta";
  };

  const ir = (clave: string) => document.getElementById(`apartado-${clave}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const pestanaClase = (activa: boolean) => `flex-1 h-[34px] rounded-[7px] text-[13px] font-extrabold cursor-pointer ${activa ? "bg-surface shadow-[0_2px_6px_rgba(1,13,61,0.1)]" : ""}`;

  const campoAjuste = (name: keyof T) => {
    const campo = ctx.campo(name);
    if (!campo) return null;
    const bloqueado = ctx.bloqueado(name);
    // Con botones dentro, la imagen no va en un <label>.
    if (campo.type === "imagen") {
      return (
        <div key={String(name)} className="flex flex-col gap-1.5">
          <span className="text-[13px] font-bold">{campo.label}</span>
          <CampoImagen value={ctx.texto(name)} disabled={bloqueado} ariaLabel={campo.label} onChange={(valor) => ctx.cambiar(name, valor)} />
          {campo.ayuda && <span className="text-[12px] leading-relaxed text-text-muted">{campo.ayuda}</span>}
        </div>
      );
    }
    return (
      <label key={String(name)} className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold">{campo.label}</span>
        {campo.type === "select" ? (
          <select value={ctx.texto(name)} disabled={bloqueado} onChange={(e) => ctx.cambiar(name, e.target.value)} className={CAMPO}>
            <option value="">Selecciona una opción</option>
            {opciones(campo).map((opcion) => <option key={opcion.value} value={opcion.value}>{opcion.label}</option>)}
          </select>
        ) : campo.type === "textarea" ? (
          <textarea value={ctx.texto(name)} disabled={bloqueado} onChange={(e) => ctx.cambiar(name, e.target.value)} className={`${CAMPO} h-auto min-h-[84px] py-2 leading-relaxed`} />
        ) : (
          <input type={campo.type === "number" ? "number" : "text"} value={ctx.texto(name)} disabled={bloqueado} onChange={(e) => ctx.cambiar(name, e.target.value)} className={CAMPO} />
        )}
        {bloqueado && <span className="text-[12px] text-text-muted">Solo se puede indicar al crear el registro.</span>}
        {campo.ayuda && <span className="text-[12px] leading-relaxed text-text-muted">{campo.ayuda}</span>}
      </label>
    );
  };

  const video = (uri: keyof T, tipo: keyof T) => {
    const direccion = ctx.texto(uri).trim();
    const id = youtubeId(direccion);
    const esVideo = ctx.texto(tipo) === "1";
    return (
      <div className="flex flex-col gap-2">
        {esVideo && id ? (
          <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt="Miniatura del vídeo" className="aspect-video w-full rounded-[10px] object-cover" />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-[10px] bg-surface-hover px-6 text-center text-[13px] text-text-muted">
            {direccion ? (esVideo ? "No se reconoce el enlace de YouTube." : `Imagen de la web: ${direccion}`) : "Esta ficha no tiene vídeo ni imagen."}
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={ctx.texto(uri)} onChange={(e) => ctx.cambiar(uri, e.target.value)} placeholder="Pega el enlace de YouTube o la dirección de la imagen" aria-label={ctx.campo(uri)?.label} className={CAMPO} />
          <select value={ctx.texto(tipo)} onChange={(e) => ctx.cambiar(tipo, e.target.value)} aria-label={ctx.campo(tipo)?.label} className={`${CAMPO} sm:w-[200px]`}>
            <option value="">Tipo</option>
            {opciones(ctx.campo(tipo)).map((opcion) => <option key={opcion.value} value={opcion.value}>{opcion.label}</option>)}
          </select>
        </div>
        {ctx.campo(uri)?.ayuda && <span className="text-[12px] leading-relaxed text-text-muted">{ctx.campo(uri)?.ayuda}</span>}
      </div>
    );
  };

  const faltan = apartados.filter((a) => estado(a) === "falta" || estado(a) === "vacio").length;

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
      <article className="flex-1 min-w-0 rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)] px-5 py-8 md:px-14 md:py-12 flex flex-col gap-3 text-text-primary">
        <p className="text-[13px] text-text-muted">Se escribe sobre la ficha, en el orden en que sale en la web. Los textos de ayuda en gris no se guardan.</p>

        {apartados.map((apartado) => (
          <section
            key={apartado.clave}
            id={`apartado-${apartado.clave}`}
            className={`scroll-mt-4 rounded-[10px] flex flex-col gap-2 ${apartado.oscuro ? "my-2 bg-accent px-6 py-6 text-white" : "-mx-3 px-3 py-4 hover:bg-surface-alt focus-within:bg-surface-alt"}`}
          >
            <span className={`text-[12px] font-extrabold ${apartado.oscuro ? "text-[#ccf0f9]" : "text-[#0b7fa6]"}`}>{apartado.nombre}</span>
            {apartado.campos.map((c) => (
              <div key={String(c.name)} className="flex flex-col gap-0.5">
                {c.etiqueta && <span className={`text-[12px] ${apartado.oscuro ? "text-white/70" : "text-text-muted"}`}>{c.etiqueta}</span>}
                <textarea
                  rows={1}
                  value={ctx.texto(c.name)}
                  disabled={ctx.bloqueado(c.name)}
                  onChange={(e) => ctx.cambiar(c.name, e.target.value)}
                  placeholder={c.placeholder}
                  aria-label={ctx.campo(c.name)?.label ?? c.placeholder}
                  className={`${CAMPO_PAGINA} ${ESTILOS[c.estilo]} ${apartado.oscuro ? "placeholder:text-white/50" : ""}`}
                />
              </div>
            ))}
            {apartado.video && video(apartado.video.uri, apartado.video.tipo)}
            {apartado.extra}
            {apartado.nota && (
              <p className={`flex items-start gap-2 text-[12px] leading-relaxed ${apartado.oscuro ? "text-white/80" : "text-text-muted"}`}>
                <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{apartado.nota}</span>
              </p>
            )}
          </section>
        ))}
      </article>

      <aside aria-label="Apartados y ajustes de la ficha" className="w-full xl:w-[340px] xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)] p-5 flex flex-col gap-4 text-text-primary">
        <div role="tablist" className="flex p-[3px] rounded-[10px] bg-surface-hover">
          <button type="button" role="tab" aria-selected={pestana === "apartados"} onClick={() => setPestana("apartados")} className={pestanaClase(pestana === "apartados")}>Apartados</button>
          <button type="button" role="tab" aria-selected={pestana === "ajustes"} onClick={() => setPestana("ajustes")} className={pestanaClase(pestana === "ajustes")}>Ajustes</button>
          <button type="button" role="tab" aria-selected={pestana === "google"} onClick={() => setPestana("google")} className={pestanaClase(pestana === "google")}>Google</button>
        </div>

        {pestana === "apartados" && (
          <div className="flex flex-col gap-3">
            <p className="text-[13px] text-text-muted">{faltan === 0 ? "Todos los apartados tienen sus textos." : `${faltan} de ${apartados.length} apartados con textos sin rellenar.`} El orden lo marca el diseño de la web.</p>
            <ol className="flex flex-col gap-1">
              {apartados.map((apartado) => {
                const e = estado(apartado);
                return (
                  <li key={apartado.clave}>
                    <button type="button" onClick={() => ir(apartado.clave)} className="flex h-9 w-full items-center gap-3 rounded-[7px] px-2 text-left text-[14px] font-medium hover:bg-surface-hover cursor-pointer">
                      <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COLORES[e] }} />
                      <span className="flex-1">{apartado.nombre}</span>
                      <span className="text-[12px] text-text-muted">{ESTADOS[e]}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="rounded-[10px] bg-surface-alt p-3 text-[12px] leading-relaxed text-text-muted">
              Cuenta solo los textos de cada apartado. Los puntos de cada lista (problemas, características…) se ven en su propio apartado.
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold">Dónde sale en la web</span>
              <ul className="flex flex-col gap-1 text-[13px] text-text-muted">
                {donde.map((d) => <li key={d}>→ {d}</li>)}
              </ul>
            </div>
          </div>
        )}

        {pestana === "ajustes" && <div className="flex flex-col gap-4">{ajustes.map(campoAjuste)}{extraAjustes}</div>}

        {pestana === "google" && (
          <div className="flex flex-col gap-3">
            <div className="rounded-[10px] border border-border p-4 flex flex-col gap-1">
              <span className="text-[12px] text-text-muted">NormaPro › {google.ruta}</span>
              <span className="text-[18px] leading-snug text-[#1a0dab]">{google.titulo || "Sin título"}</span>
              <span className="text-[13px] leading-relaxed text-text-muted">{google.descripcion || "Sin descripción: Google elegirá un trozo de la página."}</span>
            </div>
            <p className={`text-[12px] ${google.titulo.length > 60 ? "text-danger font-bold" : "text-text-muted"}`}>Título: {google.titulo.length} de 60 letras.</p>
            <p className={`text-[12px] ${google.descripcion.length > 160 ? "text-danger font-bold" : "text-text-muted"}`}>Descripción: {google.descripcion.length} de 160 letras.</p>
            <p className="text-[12px] leading-relaxed text-text-muted">{google.nota}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
