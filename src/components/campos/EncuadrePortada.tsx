import { useEffect, useRef, useState, type PointerEvent } from "react";
import { subirFichero } from "../shared/subirFichero";

interface EncuadrePortadaProps {
  src: string;
  nombre: string;
  alt: string;
  onGuardar: (url: string) => void;
  onCerrar: () => void;
}

// La web pinta las portadas en 16:9 (store: ActualidadGridSection.tsx y NoticiaDetalle.tsx).
const ANCHO = 1600;
const ALTO = 900;
// La ficha de la web pinta la portada a unos 700 px de ancho: por debajo se vería borrosa.
const ANCHO_MINIMO = 700;

type Modo = "completa" | "encuadrar";

// Encuadre de la portada: «Foto completa» (la foto entera con la misma foto desenfocada detrás)
// o «Encuadrar» (se acerca y se mueve la foto dentro del marco). Al guardar se sube una foto nueva de 1600×900.
export default function EncuadrePortada({ src, nombre, alt, onGuardar, onCerrar }: EncuadrePortadaProps) {
  const [foto, setFoto] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modo, setModo] = useState<Modo>("encuadrar");
  const [zoom, setZoom] = useState(1);
  const [centro, setCentro] = useState({ x: 0.5, y: 0.5 });
  const [guardando, setGuardando] = useState(false);
  const marcoRef = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de cargar la foto.
    let cancelled = false;
    const imagen = new Image();
    imagen.crossOrigin = "anonymous";
    imagen.onload = () => {
      if (!cancelled) setFoto(imagen);
    };
    imagen.onerror = () => {
      if (!cancelled) setError("No se pudo abrir la foto para encuadrarla. Súbela desde el ordenador y vuelve a probar.");
    };
    imagen.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  // Trozo de la foto que se ve en el marco 16:9, en píxeles de la foto.
  const recorte = () => {
    if (!foto) return { x: 0, y: 0, ancho: 0, alto: 0 };
    const enteroAncho = foto.naturalWidth / foto.naturalHeight > ANCHO / ALTO ? (foto.naturalHeight * ANCHO) / ALTO : foto.naturalWidth;
    const ancho = enteroAncho / zoom;
    const alto = (ancho * ALTO) / ANCHO;
    const x = Math.min(Math.max(centro.x * foto.naturalWidth - ancho / 2, 0), foto.naturalWidth - ancho);
    const y = Math.min(Math.max(centro.y * foto.naturalHeight - alto / 2, 0), foto.naturalHeight - alto);
    return { x, y, ancho, alto };
  };

  const alPulsar = (e: PointerEvent<HTMLDivElement>) => {
    if (modo !== "encuadrar") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastre.current = { x: e.clientX, y: e.clientY };
  };

  const alMover = (e: PointerEvent<HTMLDivElement>) => {
    if (!arrastre.current || !foto || !marcoRef.current) return;
    const r = recorte();
    const escala = r.ancho / marcoRef.current.clientWidth;
    const dx = (e.clientX - arrastre.current.x) * escala;
    const dy = (e.clientY - arrastre.current.y) * escala;
    arrastre.current = { x: e.clientX, y: e.clientY };
    // Se parte del centro real (ya ajustado a los bordes) para que la foto no se quede «pegada».
    setCentro({
      x: (r.x + r.ancho / 2 - dx) / foto.naturalWidth,
      y: (r.y + r.alto / 2 - dy) / foto.naturalHeight,
    });
  };

  const guardar = async () => {
    if (!foto) return;
    setGuardando(true);
    setError(null);
    try {
      const lienzo = document.createElement("canvas");
      lienzo.width = ANCHO;
      lienzo.height = ALTO;
      const dibujo = lienzo.getContext("2d");
      if (!dibujo) throw new Error("El navegador no deja preparar la foto.");
      dibujo.imageSmoothingQuality = "high";

      if (modo === "encuadrar") {
        const r = recorte();
        dibujo.drawImage(foto, r.x, r.y, r.ancho, r.alto, 0, 0, ANCHO, ALTO);
      } else {
        // Fondo: la misma foto, muy reducida y vuelta a ampliar, queda desenfocada y sin oscurecer.
        const pequena = document.createElement("canvas");
        pequena.width = 64;
        pequena.height = 36;
        const entero = foto.naturalWidth / foto.naturalHeight > ANCHO / ALTO ? foto.naturalHeight / ALTO : foto.naturalWidth / ANCHO;
        const fx = (foto.naturalWidth - ANCHO * entero) / 2;
        const fy = (foto.naturalHeight - ALTO * entero) / 2;
        pequena.getContext("2d")?.drawImage(foto, fx, fy, ANCHO * entero, ALTO * entero, 0, 0, 64, 36);
        dibujo.drawImage(pequena, 0, 0, ANCHO, ALTO);
        const escala = Math.min(ANCHO / foto.naturalWidth, ALTO / foto.naturalHeight);
        const w = foto.naturalWidth * escala;
        const h = foto.naturalHeight * escala;
        dibujo.drawImage(foto, (ANCHO - w) / 2, (ALTO - h) / 2, w, h);
      }

      const datos = await new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, "image/jpeg", 0.88));
      if (!datos) throw new Error("No se pudo preparar la foto encuadrada.");
      const subido = await subirFichero(new File([datos], `portada-${nombre || "entrada"}.jpg`, { type: "image/jpeg" }), alt);
      onGuardar(subido.url);
    } catch (e) {
      // Una foto de otro dominio sin permiso (CORS) no se puede leer: el navegador lo avisa al guardar.
      setError(e instanceof DOMException ? "Esta foto no se puede encuadrar desde la biblioteca. Súbela desde el ordenador y vuelve a probar." : e instanceof Error ? e.message : "No se pudo guardar el encuadre.");
    } finally {
      setGuardando(false);
    }
  };

  const r = recorte();
  // Pequeña: el trozo elegido mide menos de ANCHO_MINIMO, o la foto completa se amplía más de 1,6 veces.
  const pequena =
    foto !== null && (modo === "encuadrar" ? r.ancho < ANCHO_MINIMO : Math.min(ANCHO / foto.naturalWidth, ALTO / foto.naturalHeight) > 1.6);
  const boton = (activo: boolean) =>
    `h-9 rounded-[10px] px-4 text-[13px] font-extrabold cursor-pointer ${activo ? "bg-accent text-white" : "border border-accent bg-surface text-text-primary hover:bg-surface-hover"}`;

  return (
    <div className="mt-3 flex flex-col gap-3 rounded-[10px] border border-border bg-surface-alt p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setModo("encuadrar")} className={boton(modo === "encuadrar")}>
          Encuadrar
        </button>
        <button type="button" onClick={() => setModo("completa")} className={boton(modo === "completa")}>
          Foto completa
        </button>
        {modo === "encuadrar" && (
          <label className="ml-auto flex items-center gap-2 text-[13px] font-bold">
            Acercar
            <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-36 accent-[#0b7fa6]" />
          </label>
        )}
      </div>

      <div
        ref={marcoRef}
        onPointerDown={alPulsar}
        onPointerMove={alMover}
        onPointerUp={() => (arrastre.current = null)}
        className={`relative aspect-video w-full overflow-hidden rounded-[7px] bg-surface-hover select-none touch-none ${modo === "encuadrar" ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {foto && modo === "encuadrar" && (
          <img
            src={src}
            alt=""
            draggable={false}
            className="absolute max-w-none"
            style={{
              left: `${(-r.x / r.ancho) * 100}%`,
              top: `${(-r.y / r.alto) * 100}%`,
              width: `${(foto.naturalWidth / r.ancho) * 100}%`,
              height: `${(foto.naturalHeight / r.alto) * 100}%`,
            }}
          />
        )}
        {foto && modo === "completa" && (
          <>
            <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl" />
            <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain" />
          </>
        )}
        {!foto && !error && <p className="absolute inset-0 grid place-items-center text-[13px] text-text-muted">Cargando la foto…</p>}
      </div>

      <p className="text-[12px] text-text-muted">
        {modo === "encuadrar" ? "Arrastra la foto para colocarla. " : "La foto entera, con la misma foto desenfocada a los lados. "}
        Que la gente salga entera, con aire por arriba y sin cortar por abajo. Si no se consigue, mejor otra foto o «Foto completa».
      </p>
      {pequena && <p className="text-[13px] font-bold text-danger">La foto es pequeña para este encuadre: en la web puede verse borrosa.</p>}
      {error && <p className="text-[13px] font-bold text-danger">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={guardar}
          disabled={!foto || guardando}
          className="h-10 rounded-[10px] bg-accent px-4 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
        >
          {guardando ? "Guardando…" : "Guardar encuadre"}
        </button>
        <button type="button" onClick={onCerrar} className="h-10 rounded-[10px] px-4 text-[14px] font-bold text-text-muted hover:bg-surface-hover cursor-pointer">
          Cancelar
        </button>
      </div>
    </div>
  );
}
