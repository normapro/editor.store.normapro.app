import type { UsuarioSesion } from '../types/usuarioEditor';

const EDITOR_TOKEN_KEY = 'editor_auth_token';

type JwtPayload = {
  exp?: number;
  sub?: number | string;
  nombre?: string;
  email?: string;
  rol?: string;
};

function decodeJwtPayload(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length < 2) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export function isEditorTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp || !Number.isFinite(payload.exp)) {
    return false;
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowInSeconds;
}

export function getEditorToken(): string | null {
  const token = localStorage.getItem(EDITOR_TOKEN_KEY);

  if (!token) {
    return null;
  }

  if (isEditorTokenExpired(token)) {
    clearEditorToken();
    return null;
  }

  return token;
}

// Cabeceras de autenticacion para peticiones al API (incluidas las lecturas *-editor).
// Usa el token de sesion; si no hay, el token de respaldo recibido (p. ej. por props).
export function authHeaders(fallbackToken?: string | null): Record<string, string> {
  const token = getEditorToken() ?? fallbackToken ?? null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function setEditorToken(token: string): void {
  localStorage.setItem(EDITOR_TOKEN_KEY, token);
}

export function clearEditorToken(): void {
  localStorage.removeItem(EDITOR_TOKEN_KEY);
}

export function isEditorAuthenticated(): boolean {
  return Boolean(getEditorToken());
}

// Quién ha iniciado sesión, leído del token. Un token sin papel (de antes de los papeles) cuenta como editor.
export function getEditorUsuario(): UsuarioSesion | null {
  const token = getEditorToken();
  const payload = token ? decodeJwtPayload(token) : null;
  if (!payload) {
    return null;
  }

  return {
    id: Number(payload.sub),
    nombre: payload.nombre ?? '',
    email: payload.email ?? '',
    rol: payload.rol === 'admin' ? 'admin' : 'editor',
  };
}

// Solo el administrador borra fichas y gestiona usuarios (la API lo comprueba igualmente).
export function esAdministrador(): boolean {
  return getEditorUsuario()?.rol === 'admin';
}
