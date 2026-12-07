// Fichero de la biblioteca (GET /v1/editor/ficheros). Imágenes JPG, PNG o WebP y documentos PDF.
export type TipoFichero = "image/jpeg" | "image/png" | "image/webp" | "application/pdf";

export interface Fichero {
  id: number;
  nombre: string;
  url: string;
  tipo: TipoFichero;
  tamano: number;
  ancho: number | null;
  alto: number | null;
  alt: string | null;
  subido_por: number | null;
  fecha_subida: string;
}
