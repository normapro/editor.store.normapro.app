// Construye el mensaje para el usuario a partir de una respuesta de error de la API.
// La API responde { message } en 400/401/404 y { error } en 500.
export async function describeApiError(res: Response, prefix: string): Promise<string> {
  if (res.status === 401) {
    return `${prefix}: la sesión ha caducado, vuelve a iniciar sesión.`;
  }

  let detail = '';
  try {
    const text = await res.text();
    console.error('ERROR DEL BACKEND:', res.status, text);
    try {
      const body = JSON.parse(text) as Record<string, unknown>;
      const error = body?.error as Record<string, unknown> | string | undefined;
      const candidate =
        body?.message ??
        (typeof error === 'string' ? error : error?.message ?? error?.sqlMessage);
      if (typeof candidate === 'string') {
        detail = candidate.trim();
      }
    } catch {
      // Respuesta sin JSON: solo se muestra el codigo.
    }
  } catch {
    // Sin cuerpo legible.
  }

  return detail ? `${prefix} (${res.status}): ${detail}` : `${prefix} (${res.status}).`;
}
