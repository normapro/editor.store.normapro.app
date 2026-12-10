import API_ENDPOINTS from "../../config/api";
import type { Fichero } from "../../types";
import { authHeaders } from "../../auth/session";
import { describeApiError } from "./apiError";

// Las fotos más anchas se reducen a este ancho antes de subirlas.
const ANCHO_MAXIMO = 1920;
const CALIDAD_WEBP = 0.85;

export const TIPOS_ADMITIDOS = "image/jpeg,image/png,image/webp,application/pdf";

interface Reducida {
  datos: Blob;
  nombre: string;
  ancho: number;
  alto: number;
}

// Reduce una foto en el navegador (ancho máximo y WebP). Si la reducida no pesa menos, se queda la original.
async function reducirImagen(fichero: File): Promise<Reducida> {
  const mapa = await createImageBitmap(fichero);
  const escala = Math.min(1, ANCHO_MAXIMO / mapa.width);
  const ancho = Math.round(mapa.width * escala);
  const alto = Math.round(mapa.height * escala);

  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  lienzo.getContext("2d")?.drawImage(mapa, 0, 0, ancho, alto);
  mapa.close();

  const webp = await new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, "image/webp", CALIDAD_WEBP));
  if (!webp || (escala === 1 && webp.size >= fichero.size)) {
    return { datos: fichero, nombre: fichero.name, ancho, alto };
  }
  return { datos: webp, nombre: fichero.name.replace(/\.[^.]+$/, "") + ".webp", ancho, alto };
}

// Sube una imagen (reducida antes) o un PDF a la biblioteca. Devuelve el fichero o lanza un Error con el mensaje para el usuario.
export async function subirFichero(fichero: File, alt = ""): Promise<Fichero> {
  const formulario = new FormData();

  if (fichero.type.startsWith("image/")) {
    const reducida = await reducirImagen(fichero);
    formulario.append("fichero", reducida.datos, reducida.nombre);
    formulario.append("ancho", String(reducida.ancho));
    formulario.append("alto", String(reducida.alto));
  } else {
    formulario.append("fichero", fichero, fichero.name);
  }
  if (alt.trim()) formulario.append("alt", alt.trim());

  const res = await fetch(API_ENDPOINTS.EDITOR_FICHEROS, { method: "POST", headers: authHeaders(), body: formulario });
  if (!res.ok) {
    throw new Error(await describeApiError(res, `No se pudo subir «${fichero.name}»`));
  }
  return (await res.json()) as Fichero;
}

export const formatearTamano = (bytes: number): string =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toLocaleString("es-ES", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
