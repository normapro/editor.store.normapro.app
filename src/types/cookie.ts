// Política de cookies, como la da y la guarda /v1/editor/store/cookies.
// Lista cerrada: la misma que admite la API (app/types/cookie.ts).
export const CATEGORIAS_COOKIE = ["Functional", "Statistic (anonymous)", "Marketing", "Propósito pendiente de investigación"] as const;

export type CategoriaCookie = (typeof CATEGORIAS_COOKIE)[number];

export interface CookieWeb {
  id_cookie?: number;
  nombre: string;
  link_nombre: string | null;
  caducidad: string | null;
  funcion: string | null;
  categoria: CategoriaCookie;
}

export interface TecnologiaCookies {
  id_tecnologia?: number;
  nombre: string;
  uso: string | null;
  link_uso: string | null;
  compartir_datos: string | null;
  link_compartir_datos: string | null;
  cookies: CookieWeb[];
}
