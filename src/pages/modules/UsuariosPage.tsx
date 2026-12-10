import { useEffect, useState, type FormEvent } from "react";
import Header from "../../components/layout/Header";
import API_ENDPOINTS from "../../config/api";
import type { RolEditor, UsuarioEditor } from "../../types";
import { authHeaders, esAdministrador, getEditorUsuario } from "../../auth/session";
import { describeApiError } from "../../components/shared/apiError";

// La API pide al menos 12 caracteres.
const LONGITUD_MINIMA_CLAVE = 12;

// Los dos papeles y lo que puede hacer cada uno (lo comprueba la API).
const PAPELES: { rol: RolEditor; titulo: string; color: string; descripcion: string; puede: string[] }[] = [
  {
    rol: "admin",
    titulo: "Administrador",
    color: "bg-[#010D3D]",
    descripcion: "Todo, también borrar fichas y gestionar usuarios.",
    puede: ["✓ Crea, cambia y publica", "✓ Borra fichas", "✓ Da de alta y de baja a usuarios"],
  },
  {
    rol: "editor",
    titulo: "Edita contenido",
    color: "bg-[#00B2E3]",
    descripcion: "El día a día: blog, fichas, packs y portada.",
    puede: ["✓ Crea, cambia y publica", "✓ Ve los contactos de la web", "✕ No borra fichas ni gestiona usuarios"],
  },
];

const nombrePapel = (rol: RolEditor): string => PAPELES.find((papel) => papel.rol === rol)?.titulo ?? rol;
const colorPapel = (rol: RolEditor): string => PAPELES.find((papel) => papel.rol === rol)?.color ?? "bg-border";

const iniciales = (usuario: UsuarioEditor): string =>
  (usuario.nombre || usuario.email)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");

// Datos del formulario: alta (con contraseña) o cambio (con activo).
interface FormularioUsuario {
  nombre: string;
  email: string;
  password: string;
  rol: RolEditor;
  activo: boolean;
}

const FORMULARIO_VACIO: FormularioUsuario = { nombre: "", email: "", password: "", rol: "editor", activo: true };

const claseCampo = "w-full h-10 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] placeholder:text-[#999eb1]";
const claseEtiqueta = "flex flex-col gap-1.5 text-[13px] font-bold text-text-secondary";

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioEditor[]>([]);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  // null: listado; 0: alta; otro número: id del usuario que se cambia.
  const [idEdicion, setIdEdicion] = useState<number | null>(null);
  const [formulario, setFormulario] = useState<FormularioUsuario>(FORMULARIO_VACIO);
  const [claveNueva, setClaveNueva] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const idSesion = getEditorUsuario()?.id;
  const admin = esAdministrador();

  useEffect(() => {
    if (!admin) return;
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;

    fetch(API_ENDPOINTS.EDITOR_USUARIOS, { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) {
          const texto = await describeApiError(res, "No se pudo cargar la lista de usuarios");
          if (!cancelled) setErrorLista(texto);
          return;
        }
        const data = (await res.json()) as UsuarioEditor[];
        if (!cancelled) {
          setUsuarios(data);
          setErrorLista(null);
        }
      })
      .catch(() => {
        if (!cancelled) setErrorLista("No se pudo cargar la lista de usuarios.");
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, [admin, reloadKey]);

  const abrirAlta = () => {
    setFormulario(FORMULARIO_VACIO);
    setMensaje(null);
    setIdEdicion(0);
  };

  const abrirCambio = (usuario: UsuarioEditor) => {
    setFormulario({ nombre: usuario.nombre, email: usuario.email, password: "", rol: usuario.rol, activo: usuario.activo });
    setClaveNueva("");
    setMensaje(null);
    setIdEdicion(usuario.id);
  };

  const cerrar = () => {
    setIdEdicion(null);
    setMensaje(null);
  };

  const guardar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (idEdicion === null) return;

    const esAlta = idEdicion === 0;
    if (esAlta && formulario.password.length < LONGITUD_MINIMA_CLAVE) {
      setMensaje({ tipo: "error", texto: `La contraseña necesita al menos ${LONGITUD_MINIMA_CLAVE} caracteres.` });
      return;
    }

    const cuerpo = esAlta
      ? { nombre: formulario.nombre, email: formulario.email, password: formulario.password, rol: formulario.rol }
      : { nombre: formulario.nombre, rol: formulario.rol, activo: formulario.activo };

    setGuardando(true);
    try {
      const res = await fetch(esAlta ? API_ENDPOINTS.EDITOR_USUARIOS : `${API_ENDPOINTS.EDITOR_USUARIOS}/${idEdicion}`, {
        method: esAlta ? "POST" : "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(cuerpo),
      });

      if (!res.ok) {
        setMensaje({ tipo: "error", texto: await describeApiError(res, esAlta ? "No se pudo dar de alta" : "No se pudo guardar") });
        return;
      }

      setReloadKey((prev) => prev + 1);
      setIdEdicion(null);
      setMensaje({ tipo: "ok", texto: esAlta ? "Usuario dado de alta. Pásale su contraseña en persona, no por correo." : "Cambios guardados." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    } finally {
      setGuardando(false);
    }
  };

  const ponerClave = async () => {
    if (!idEdicion) return;
    if (claveNueva.length < LONGITUD_MINIMA_CLAVE) {
      setMensaje({ tipo: "error", texto: `La contraseña necesita al menos ${LONGITUD_MINIMA_CLAVE} caracteres.` });
      return;
    }

    setGuardando(true);
    try {
      const res = await fetch(`${API_ENDPOINTS.EDITOR_USUARIOS}/${idEdicion}/clave`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ nueva: claveNueva }),
      });

      if (!res.ok) {
        setMensaje({ tipo: "error", texto: await describeApiError(res, "No se pudo cambiar la contraseña") });
        return;
      }

      setClaveNueva("");
      setMensaje({ tipo: "ok", texto: "Contraseña nueva puesta. Pásasela en persona, no por correo." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    } finally {
      setGuardando(false);
    }
  };

  if (!admin) {
    return (
      <>
        <Header title="Usuarios y permisos" />
        <main className="p-4 md:p-8">
          <div className="mx-auto max-w-[1280px] rounded-[10px] border-l-4 border-[#CCA1DD] bg-[#f5ecf8] px-4 py-3 text-[14px]">
            Solo un administrador puede ver y cambiar los usuarios del editor.
          </div>
        </main>
      </>
    );
  }

  const esAlta = idEdicion === 0;
  const esUnoMismo = idEdicion !== null && idEdicion === idSesion;

  return (
    <>
      <Header title="Usuarios y permisos" subtitle="Quién entra al editor y qué puede hacer" />

      <main className="p-4 md:p-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
          {mensaje && (
            <div
              role="status"
              className={`rounded-[10px] border-l-4 px-4 py-3 text-[14px] font-bold text-text-primary ${
                mensaje.tipo === "ok" ? "border-[#64D8CC] bg-[#e0f7f5]" : "border-danger bg-[#fce8ef]"
              }`}
            >
              {mensaje.texto}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PAPELES.map((papel) => (
              <div key={papel.rol} className="flex flex-col gap-2.5 rounded-[10px] border border-border bg-surface p-5">
                <span className="flex items-center gap-2.5">
                  <span aria-hidden="true" className={`h-3 w-3 rounded-full ${papel.color}`} />
                  <b className="text-[17px] font-extrabold">{papel.titulo}</b>
                </span>
                <span className="text-[13px] text-text-muted">{papel.descripcion}</span>
                <ul className="flex flex-col gap-1 text-[13px]">
                  {papel.puede.map((linea) => (
                    <li key={linea}>{linea}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {idEdicion !== null ? (
            <form onSubmit={guardar} className="flex flex-col gap-5 rounded-[10px] bg-surface p-6 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
              <h2 className="text-[20px] font-extrabold">{esAlta ? "Dar de alta a una persona" : formulario.nombre}</h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className={claseEtiqueta}>
                  Nombre
                  <input
                    className={claseCampo}
                    value={formulario.nombre}
                    onChange={(e) => setFormulario((prev) => ({ ...prev, nombre: e.target.value }))}
                    required
                  />
                </label>

                <label className={claseEtiqueta}>
                  Email (con él entra)
                  <input
                    type="email"
                    className={`${claseCampo} disabled:bg-surface-alt disabled:text-text-muted`}
                    value={formulario.email}
                    onChange={(e) => setFormulario((prev) => ({ ...prev, email: e.target.value }))}
                    disabled={!esAlta}
                    required
                  />
                </label>

                {esAlta && (
                  <label className={claseEtiqueta}>
                    Contraseña para su primera entrada
                    <input
                      type="password"
                      autoComplete="new-password"
                      className={claseCampo}
                      value={formulario.password}
                      onChange={(e) => setFormulario((prev) => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <span className="text-[12px] font-normal text-text-muted">
                      Al menos {LONGITUD_MINIMA_CLAVE} caracteres. Luego la cambia desde «Cambiar mi contraseña».
                    </span>
                  </label>
                )}

                <label className={claseEtiqueta}>
                  Permiso
                  <select
                    className={`${claseCampo} disabled:bg-surface-alt disabled:text-text-muted`}
                    value={formulario.rol}
                    onChange={(e) => setFormulario((prev) => ({ ...prev, rol: e.target.value as RolEditor }))}
                    disabled={esUnoMismo}
                  >
                    {PAPELES.map((papel) => (
                      <option key={papel.rol} value={papel.rol}>
                        {papel.titulo}
                      </option>
                    ))}
                  </select>
                </label>

                {!esAlta && (
                  <label className="flex items-center gap-2 text-[14px] font-bold text-text-secondary">
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={formulario.activo}
                      onChange={(e) => setFormulario((prev) => ({ ...prev, activo: e.target.checked }))}
                      disabled={esUnoMismo}
                    />
                    Puede entrar al editor
                  </label>
                )}
              </div>

              {esUnoMismo && (
                <p className="text-[13px] text-text-muted">
                  Eres tú: no puedes quitarte el permiso de administrador ni darte de baja, para que el editor no se quede sin nadie que gestione usuarios.
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={guardando}
                  className="h-[42px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
                >
                  {esAlta ? "Dar de alta" : "Guardar"}
                </button>
                <button
                  type="button"
                  onClick={cerrar}
                  className="h-[42px] rounded-[10px] border border-border px-4 text-[14px] font-bold text-text-secondary hover:bg-surface-hover cursor-pointer"
                >
                  Volver al listado
                </button>
              </div>

              {!esAlta && !esUnoMismo && (
                <div className="flex flex-col gap-3 border-t border-border pt-5">
                  <b className="text-[15px] font-extrabold">¿Ha olvidado su contraseña?</b>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <label className={`${claseEtiqueta} sm:w-80`}>
                      Contraseña nueva
                      <input
                        type="password"
                        autoComplete="new-password"
                        className={claseCampo}
                        value={claveNueva}
                        onChange={(e) => setClaveNueva(e.target.value)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={ponerClave}
                      disabled={guardando}
                      className="h-10 rounded-[10px] border border-accent bg-surface px-4 font-extrabold text-text-primary hover:bg-surface-hover cursor-pointer disabled:opacity-60"
                    >
                      Poner contraseña nueva
                    </button>
                  </div>
                </div>
              )}
            </form>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={abrirAlta}
                  className="h-[42px] min-w-[120px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer"
                >
                  + Dar de alta
                </button>
              </div>

              {errorLista ? (
                <div className="rounded-[10px] border-l-4 border-danger bg-[#fce8ef] px-4 py-3 text-[14px] font-bold text-text-primary">{errorLista}</div>
              ) : (
                <div className="overflow-x-auto rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
                  <table className="min-w-full">
                    <thead className="border-b border-border bg-surface-alt">
                      <tr>
                        <th className="h-11 px-5 text-left text-[12px] font-extrabold text-text-muted">Persona</th>
                        <th className="h-11 px-5 text-left text-[12px] font-extrabold text-text-muted">Permiso</th>
                        <th className="h-11 px-5 text-left text-[12px] font-extrabold text-text-muted">Estado</th>
                        <th className="h-11 px-5 text-right text-[12px] font-extrabold text-text-muted">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {usuarios.map((usuario) => (
                        <tr key={usuario.id} className="hover:bg-surface-hover">
                          <td className="px-5 py-3">
                            <span className="flex items-center gap-2.5">
                              <span aria-hidden="true" className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-[#eaeaf2] text-[12px] font-black">
                                {iniciales(usuario)}
                              </span>
                              <span className="flex flex-col">
                                <b className="text-[14px]">
                                  {usuario.nombre}
                                  {usuario.id === idSesion && <span className="font-normal text-text-muted"> (tú)</span>}
                                </b>
                                <span className="text-[12px] text-text-muted">{usuario.email}</span>
                              </span>
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full border border-border px-2.5 text-[12px] font-extrabold">
                              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${colorPapel(usuario.rol)}`} />
                              {nombrePapel(usuario.rol)}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-[13px]">
                            {usuario.activo ? "Puede entrar" : <span className="text-text-muted">De baja</span>}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => abrirCambio(usuario)}
                              className="h-9 rounded-[10px] border border-accent bg-surface px-3 text-[13px] font-extrabold text-text-primary hover:bg-surface-hover cursor-pointer"
                            >
                              Cambiar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
