import { useState, type KeyboardEvent, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import type { Actualidad } from "../../types/actualidad";
import type { ContextoCampos } from "../../types/editor";
import { Multiselect } from "../../components/campos/Multiselect";
import { ParagraphsEditor } from "../../components/campos/ParagraphsEditor";
import { HtmlEditor } from "../../components/campos/HtmlEditor";
import { GaleriaEditor } from "../../components/campos/GaleriaEditor";
import { EventoEditor } from "../../components/campos/EventoEditor";
import CampoImagen from "../../components/campos/CampoImagen";
import EncuadrePortada from "../../components/campos/EncuadrePortada";

// Noticia escrita sobre la página: el orden y el aspecto siguen a la ficha de la web (store, NoticiaDetalle.tsx).
// Los campos y lo que se guarda son los mismos de ACTUALIDAD_FIELDS; Editor sigue cargando y guardando.

type Ctx = ContextoCampos<Actualidad>;
type Extra = "puntos_clave" | "cita" | "galeria" | "evento" | "url_original" | "cuerpo_html";

const MODELOS = [
  { valor: "noticia", nombre: "Noticia", ayuda: "Con foto" },
  { valor: "video", nombre: "Vídeo", ayuda: "El vídeo va arriba" },
  { valor: "articulo", nombre: "Artículo", ayuda: "Texto con formato" },
] as const;

const BLOQUES: Array<{ clave: Extra; nombre: string; ayuda: string }> = [
  { clave: "puntos_clave", nombre: "Lo que debes saber", ayuda: "Hasta 6 frases cortas en una caja" },
  { clave: "cuerpo_html", nombre: "Texto con formato", ayuda: "Subtítulos, listas, enlaces y citas" },
  { clave: "cita", nombre: "Frase destacada", ayuda: "Una frase con su autor" },
  { clave: "galeria", nombre: "Galería de fotos", ayuda: "Hasta 12 fotos debajo del texto" },
  { clave: "evento", nombre: "Ficha del evento", ayuda: "Fecha, lugar y quién organiza" },
  { clave: "url_original", nombre: "Publicación original", ayuda: "Botón al post de LinkedIn u otra red" },
];

// Misma expresión que la web (store, actualidadUtils.ts): youtu.be, watch, embed y shorts.
const youtubeId = (url: string): string | null => {
  const match = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match ? match[1] : null;
};

const lista = (valor: unknown): unknown[] => (Array.isArray(valor) ? valor : []);
const textoLleno = (valor: unknown): boolean => typeof valor === "string" && valor.trim().length > 0;

const tieneValor = (ctx: Ctx, clave: Extra): boolean => {
  const valor = ctx.valor(clave);
  if (clave === "evento") {
    const evento = valor && typeof valor === "object" ? (valor as Record<string, unknown>) : {};
    return ["fecha", "lugar", "organizador"].some((k) => textoLleno(evento[k]));
  }
  if (clave === "puntos_clave" || clave === "galeria") return lista(valor).length > 0;
  return textoLleno(valor);
};

const VACIO: Record<Extra, unknown> = { puntos_clave: null, cita: null, galeria: null, evento: null, url_original: null, cuerpo_html: null };

const campoPagina = "w-full resize-none bg-transparent outline-none placeholder:text-[#999eb1] [field-sizing:content]";

function Bloque({ titulo, onQuitar, children }: { titulo: string; onQuitar?: () => void; children: ReactNode }) {
  return (
    <section className="group relative rounded-[10px] -mx-3 px-3 py-2 hover:bg-surface-alt focus-within:bg-surface-alt">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[12px] font-extrabold text-[#0b7fa6]">{titulo}</span>
        {onQuitar && (
          <button type="button" onClick={onQuitar} className="flex items-center gap-1 rounded-[7px] px-2 h-7 text-[12px] font-bold text-text-muted hover:bg-surface-hover hover:text-text-primary cursor-pointer">
            <X size={14} /> Quitar
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

export function ActualidadNoticia({ ctx }: { ctx: Ctx }) {
  const [extras, setExtras] = useState<Extra[]>([]);
  const [menu, setMenu] = useState(false);
  const [pestana, setPestana] = useState<"ajustes" | "google" | "repaso">("ajustes");
  const [encuadrando, setEncuadrando] = useState(false);
  // Foto de la que sale el encuadre: al volver a encuadrar se parte de ella y no de la ya recortada.
  const [origenPortada, setOrigenPortada] = useState<string | null>(null);

  const tipo = ctx.texto("tipo") || "noticia";
  const titulo = ctx.texto("title");
  const entradilla = ctx.texto("entradilla");
  const videoUrl = ctx.texto("video_url");
  const idVideo = youtubeId(videoUrl);
  const imagen = ctx.texto("imagen");
  const slug = ctx.texto("slug");
  const parrafos = lista(ctx.valor("content")).map(String);
  const galeria = lista(ctx.valor("galeria")) as Array<{ src?: string; alt?: string }>;
  const puntos = lista(ctx.valor("puntos_clave"));

  const visible = (clave: Extra) => extras.includes(clave) || tieneValor(ctx, clave) || (clave === "cuerpo_html" && tipo === "articulo");
  const anadir = (clave: Extra) => {
    setExtras((prev) => (prev.includes(clave) ? prev : [...prev, clave]));
    setMenu(false);
  };
  const quitar = (clave: Extra) => {
    setExtras((prev) => prev.filter((item) => item !== clave));
    ctx.cambiar(clave, VACIO[clave]);
  };
  const disponibles = BLOQUES.filter((bloque) => !visible(bloque.clave));

  // «/» fuera de un campo de texto abre el menú de bloques, como en el diseño.
  const alPulsar = (e: KeyboardEvent<HTMLDivElement>) => {
    const destino = e.target as HTMLElement;
    const escribiendo = ["INPUT", "TEXTAREA", "SELECT"].includes(destino.tagName) || destino.isContentEditable;
    if (e.key === "/" && !escribiendo) {
      e.preventDefault();
      setMenu(true);
    }
    if (e.key === "Escape") setMenu(false);
  };

  const descripcion = (entradilla || parrafos.find((p) => p.trim()) || "").replace(/\s+/g, " ").trim();
  const tituloGoogle = `${titulo} | NormaPro`;

  const repaso: Array<{ ok: boolean; texto: string; detalle: string }> = [
    { ok: titulo.trim().length > 0 && tituloGoogle.length <= 60, texto: "Título claro", detalle: titulo.trim() ? `${tituloGoogle.length} de 60 letras en Google, contando « | NormaPro».` : "Falta el título." },
    { ok: entradilla.trim().length > 0 && entradilla.length <= 400, texto: "Entradilla", detalle: entradilla.trim() ? `${entradilla.length} de 400 letras. Es también la descripción en Google.` : "Falta: una o dos frases que resuman la entrada." },
    tipo === "video"
      ? { ok: Boolean(idVideo), texto: "Vídeo de YouTube", detalle: idVideo ? "El enlace es válido." : "Falta o no es un enlace de YouTube." }
      : { ok: imagen.trim().length > 0, texto: "Foto principal", detalle: imagen.trim() ? "Indicada." : "Falta la foto." },
    { ok: tipo === "video" || ctx.texto("pie_foto").trim().length > 0, texto: "Pie de foto", detalle: "Dice qué se ve; también lo leen quienes no ven la foto." },
    { ok: galeria.every((foto) => textoLleno(foto.src) && textoLleno(foto.alt)), texto: "Galería", detalle: galeria.length ? `${galeria.filter((f) => textoLleno(f.alt)).length} de ${galeria.length} fotos con descripción.` : "Sin galería." },
    { ok: parrafos.some((p) => p.trim()) || textoLleno(ctx.valor("cuerpo_html")), texto: "Texto", detalle: "La entrada tiene texto." },
    { ok: puntos.length <= 6, texto: "Lo que debes saber", detalle: puntos.length ? `${puntos.length} de 6 frases.` : "Sin caja (es opcional)." },
    { ok: ctx.texto("categoria").length > 0, texto: "Temas", detalle: "Al menos un tema para los filtros de Actualidad." },
  ];

  const opcionesPack = ctx.campo("id_pack")?.options ?? [];
  const pestanaClase = (activa: boolean) => `flex-1 h-[34px] rounded-[7px] text-[13px] font-extrabold cursor-pointer ${activa ? "bg-surface shadow-[0_2px_6px_rgba(1,13,61,0.1)]" : ""}`;
  const etiqueta = "text-[13px] font-bold";
  const campo = "h-[40px] w-full rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] disabled:bg-surface-alt disabled:opacity-60";

  return (
    <div className="flex flex-col xl:flex-row gap-5 items-start" onKeyDown={alPulsar}>
      <article className="w-full xl:flex-1 min-w-0 rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)] px-6 py-8 md:px-14 md:py-12 flex flex-col gap-5">
        <p className="text-[13px] text-text-muted">Se escribe sobre la página, tal y como sale en la web. Pulsa <b className="text-text-primary">/</b> para añadir un bloque.</p>

        <textarea aria-label="Título" rows={2} value={titulo} onChange={(e) => ctx.cambiar("title", e.target.value)} placeholder="Título de la entrada" className={`${campoPagina} text-[30px] md:text-[35px] leading-[1.1] font-black tracking-[-0.01em]`} />

        <textarea aria-label="Entradilla" rows={2} value={entradilla} maxLength={400} onChange={(e) => ctx.cambiar("entradilla", e.target.value)} placeholder="Entradilla: una o dos frases que resuman la entrada" className={`${campoPagina} text-[19px] leading-[1.4] font-semibold`} />

        {tipo === "video" ? (
          <Bloque titulo="Vídeo de YouTube">
            {idVideo ? (
              <img src={`https://img.youtube.com/vi/${idVideo}/hqdefault.jpg`} alt="Miniatura del vídeo" className="w-full aspect-video object-cover rounded-[10px] mb-3" />
            ) : (
              <div className="w-full aspect-video rounded-[10px] bg-surface-hover grid place-items-center text-[14px] text-text-muted mb-3">Pega abajo el enlace de YouTube</div>
            )}
            <input aria-label="Enlace del vídeo" value={videoUrl} onChange={(e) => ctx.cambiar("video_url", e.target.value)} placeholder="https://youtu.be/…" className={campo} />
            <p className="mt-2 text-[12px] text-text-muted">Vale el enlace corto, el normal, el de inserción y los shorts. En la web sale detrás del aviso de cookies.</p>
          </Bloque>
        ) : (
          <Bloque titulo="Foto principal">
            {/^https?:\/\//.test(imagen) ? (
              <img src={imagen} alt={ctx.texto("pie_foto") || "Foto principal"} className="w-full aspect-video object-cover rounded-[10px] mb-3" />
            ) : (
              <div className="w-full aspect-video rounded-[10px] bg-surface-hover grid place-items-center text-[13px] text-text-muted mb-3 px-4 text-center">
                {imagen ? `Foto de la web: ${imagen}` : "Sin foto todavía"}
              </div>
            )}
            <CampoImagen
              ariaLabel="Ruta de la foto"
              value={imagen}
              onChange={(valor) => {
                ctx.cambiar("imagen", valor);
                setOrigenPortada(null);
              }}
            />
            {/^https?:\/\//.test(imagen) &&
              (encuadrando ? (
                <EncuadrePortada
                  src={origenPortada ?? imagen}
                  nombre={slug}
                  alt={ctx.texto("pie_foto") || titulo}
                  onGuardar={(url) => {
                    setOrigenPortada((prev) => prev ?? imagen);
                    ctx.cambiar("imagen", url);
                    setEncuadrando(false);
                  }}
                  onCerrar={() => setEncuadrando(false)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEncuadrando(true)}
                  className="mt-2 h-10 rounded-[10px] border border-accent bg-surface px-4 text-[14px] font-extrabold text-text-primary hover:bg-surface-hover cursor-pointer"
                >
                  Encuadrar la portada
                </button>
              ))}
            <input aria-label="Pie de foto" value={ctx.texto("pie_foto")} onChange={(e) => ctx.cambiar("pie_foto", e.target.value)} placeholder="Pie de foto: qué se ve y quiénes salen" className={`${campo} mt-2`} />
          </Bloque>
        )}

        {visible("puntos_clave") && (
          <Bloque titulo="Lo que debes saber" onQuitar={() => quitar("puntos_clave")}>
            <div className="rounded-[10px] bg-[#e4f6fc] p-4">
              <ParagraphsEditor value={puntos.map(String)} onChange={(v) => ctx.cambiar("puntos_clave", v)} />
            </div>
          </Bloque>
        )}

        {visible("cuerpo_html") ? (
          <Bloque titulo="Texto con formato" onQuitar={tipo === "articulo" ? undefined : () => quitar("cuerpo_html")}>
            <HtmlEditor value={ctx.valor("cuerpo_html")} onChange={(v) => ctx.cambiar("cuerpo_html", v)} />
          </Bloque>
        ) : (
          <Bloque titulo="Texto">
            <ParagraphsEditor value={parrafos} onChange={(v) => ctx.cambiar("content", v)} />
          </Bloque>
        )}

        {visible("cita") && (
          <Bloque titulo="Frase destacada" onQuitar={() => quitar("cita")}>
            <div className="border-l-4 border-[#00aae0] pl-4">
              <textarea aria-label="Frase destacada" rows={2} value={ctx.texto("cita")} onChange={(e) => ctx.cambiar("cita", e.target.value)} placeholder="«La frase que quieres destacar»" className={`${campoPagina} text-[19px] font-extrabold leading-[1.35]`} />
              <input aria-label="Autor de la frase" value={ctx.texto("cita_autor")} onChange={(e) => ctx.cambiar("cita_autor", e.target.value)} placeholder="Nombre y cargo de quien lo dice" className={`${campoPagina} text-[14px] font-semibold text-text-muted`} />
            </div>
          </Bloque>
        )}

        {visible("url_original") && (
          <Bloque titulo="Publicación original" onQuitar={() => quitar("url_original")}>
            <input aria-label="Enlace a la publicación original" value={ctx.texto("url_original")} onChange={(e) => ctx.cambiar("url_original", e.target.value)} placeholder="https://www.linkedin.com/…" className={campo} />
            <p className="mt-2 text-[12px] text-text-muted">Sale como botón «Ver la publicación original».</p>
          </Bloque>
        )}

        {visible("galeria") && (
          <Bloque titulo="Galería de fotos" onQuitar={() => quitar("galeria")}>
            <GaleriaEditor value={ctx.valor("galeria")} onChange={(v) => ctx.cambiar("galeria", v)} />
          </Bloque>
        )}

        {visible("evento") && (
          <Bloque titulo="Ficha del evento" onQuitar={() => quitar("evento")}>
            <EventoEditor value={ctx.valor("evento")} onChange={(v) => ctx.cambiar("evento", v)} />
            <p className="mt-2 text-[12px] text-text-muted">En la web sale en la columna de la derecha.</p>
          </Bloque>
        )}

        {disponibles.length > 0 && (
          <div className="relative">
            <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} className="flex items-center gap-2 h-10 px-3 rounded-[10px] border border-dashed border-border-dark text-[14px] font-extrabold text-text-muted hover:text-text-primary hover:border-accent cursor-pointer">
              <Plus size={16} /> Añadir bloque <span className="font-medium">(o pulsa /)</span>
            </button>
            {menu && (
              <div role="menu" className="absolute left-0 top-12 z-20 w-[340px] max-w-full rounded-[10px] border border-border bg-surface p-1.5 shadow-[0_12px_32px_rgba(1,13,61,0.14)]">
                <span className="block px-2.5 py-1.5 text-[12px] font-extrabold text-text-muted">Bloques que la web sabe pintar</span>
                {disponibles.map((bloque) => (
                  <button key={bloque.clave} type="button" role="menuitem" onClick={() => anadir(bloque.clave)} className="w-full text-left flex flex-col px-2.5 py-2 rounded-[7px] hover:bg-surface-hover cursor-pointer">
                    <b className="text-[14px]">{bloque.nombre}</b>
                    <span className="text-[12px] text-text-muted">{bloque.ayuda}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </article>

      <aside aria-label="Ajustes de la entrada" className="w-full xl:w-[340px] xl:sticky xl:top-4 rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)] p-5 flex flex-col gap-4">
        <div role="tablist" className="flex p-[3px] rounded-[10px] bg-surface-hover">
          <button type="button" role="tab" aria-selected={pestana === "ajustes"} onClick={() => setPestana("ajustes")} className={pestanaClase(pestana === "ajustes")}>Ajustes</button>
          <button type="button" role="tab" aria-selected={pestana === "google"} onClick={() => setPestana("google")} className={pestanaClase(pestana === "google")}>Google</button>
          <button type="button" role="tab" aria-selected={pestana === "repaso"} onClick={() => setPestana("repaso")} className={pestanaClase(pestana === "repaso")}>Repaso</button>
        </div>

        {pestana === "ajustes" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className={etiqueta}>Modelo de entrada</span>
              <div role="radiogroup" className="grid grid-cols-3 gap-1.5">
                {MODELOS.map((modelo) => (
                  <button key={modelo.valor} type="button" role="radio" aria-checked={tipo === modelo.valor} onClick={() => ctx.cambiar("tipo", modelo.valor)} className={`flex flex-col items-start rounded-[10px] border px-2.5 py-2 text-left cursor-pointer ${tipo === modelo.valor ? "border-accent bg-[#eaeaf2]" : "border-border hover:bg-surface-hover"}`}>
                    <b className="text-[13px]">{modelo.nombre}</b>
                    <span className="text-[11px] text-text-muted leading-tight">{modelo.ayuda}</span>
                  </button>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className={etiqueta}>Fecha</span>
              <input type="date" value={ctx.texto("fecha")} onChange={(e) => ctx.cambiar("fecha", e.target.value)} className={campo} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={etiqueta}>Dirección en la web</span>
              <input value={slug} disabled={ctx.bloqueado("slug")} onChange={(e) => ctx.cambiar("slug", e.target.value)} placeholder="tres-empresas-de-jaen" className={campo} />
              <span className="text-[12px] text-text-muted break-all">/actualidad/{slug || "…"}{ctx.bloqueado("slug") ? " · solo se indica al crearla" : ""}</span>
            </label>
            <div className="flex flex-col gap-1.5">
              <span className={etiqueta}>Temas</span>
              <Multiselect value={ctx.valor("categoria") as string | string[]} options={ctx.campo("categoria")?.options ?? []} onChange={(v) => ctx.cambiar("categoria", v)} />
            </div>
            <label className="flex flex-col gap-1.5">
              <span className={etiqueta}>Pack relacionado</span>
              <select value={ctx.texto("id_pack")} onChange={(e) => ctx.cambiar("id_pack", e.target.value)} className={campo}>
                <option value="">Ninguno</option>
                {opcionesPack.map((opcion) => {
                  const valor = typeof opcion === "object" ? opcion.value : opcion;
                  const nombre = typeof opcion === "object" ? opcion.label : opcion;
                  return <option key={valor} value={valor}>{nombre}</option>;
                })}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={etiqueta}>Soluciones relacionadas (ids)</span>
              <input value={ctx.texto("id_soluciones")} onChange={(e) => ctx.cambiar("id_soluciones", e.target.value)} placeholder="3,15" className={campo} />
              <span className="text-[12px] text-text-muted">{ctx.campo("id_soluciones")?.ayuda}</span>
            </label>
          </div>
        )}

        {pestana === "google" && (
          <div className="flex flex-col gap-3">
            <div className="rounded-[10px] border border-border p-4 flex flex-col gap-1">
              <span className="text-[12px] text-text-muted break-all">NormaPro › actualidad › {slug || "…"}</span>
              <b className="text-[17px] font-bold leading-snug text-[#0b7fa6]">{titulo ? (tituloGoogle.length > 60 ? `${tituloGoogle.slice(0, 59)}…` : tituloGoogle) : "Título de la entrada | NormaPro"}</b>
              <span className="text-[13px] leading-relaxed">{descripcion ? (descripcion.length > 160 ? `${descripcion.slice(0, 159)}…` : descripcion) : "Se toma de la entradilla o, si no hay, del primer párrafo."}</span>
            </div>
            <p className="text-[12px] text-text-muted">Vista aproximada. Título: {tituloGoogle.length} de 60 letras. Descripción: {Math.min(descripcion.length, 160)} de 160.</p>
          </div>
        )}

        {pestana === "repaso" && (
          <div className="flex flex-col gap-2">
            <p className="text-[13px] text-text-muted">Consejos con el estilo del blog. Se puede guardar igual.</p>
            {repaso.map((punto) => (
              <div key={punto.texto} className={`flex gap-2.5 items-start rounded-[10px] px-3 py-2.5 ${punto.ok ? "bg-surface-alt" : "bg-[#fce8ef]"}`}>
                <span aria-hidden="true" className={`shrink-0 grid place-items-center w-[22px] h-[22px] rounded-full text-[12px] font-black ${punto.ok ? "bg-[#64d8cc]" : "bg-[#ef8aab]"}`}>{punto.ok ? "✓" : "!"}</span>
                <span className="flex flex-col"><b className="text-[13px]">{punto.ok ? "" : "Revisar: "}{punto.texto}</b><span className="text-[12px] text-text-muted">{punto.detalle}</span></span>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
