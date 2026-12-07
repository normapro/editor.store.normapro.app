// Papel de un usuario del editor: «editor» crea y cambia contenido; «admin» además borra fichas y gestiona usuarios.
export type RolEditor = "editor" | "admin";

// Usuario tal como lo devuelve GET /v1/editor/usuarios (nunca trae la contraseña).
export interface UsuarioEditor {
  id: number;
  nombre: string;
  email: string;
  rol: RolEditor;
  activo: boolean;
}

// Usuario de la sesión, leído del token.
export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
  rol: RolEditor;
}
