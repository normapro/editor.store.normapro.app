export interface Actualidad {
  id_noticia: number;
  imagen: string;
  fecha: string;
  title: string;
  slug: string;
  content: string;
  categoria: string;
  id_pack: number;
  id_soluciones: string;
  tipo: "noticia" | "video" | "articulo" | null;
  entradilla: string | null;
  pie_foto: string | null;
  url_original: string | null;
  video_url: string | null;
  galeria: Array<{ src: string; alt: string | null }> | null;
  evento: { fecha: string | null; lugar: string | null; organizador: string | null } | null;
  puntos_clave: string[] | null;
  cita: string | null;
  cita_autor: string | null;
  cuerpo_html: string | null;
}
