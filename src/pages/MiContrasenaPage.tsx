import { useState, type FormEvent } from "react";
import Header from "../components/layout/Header";
import API_ENDPOINTS from "../config/api";
import { authHeaders } from "../auth/session";
import { describeApiError } from "../components/shared/apiError";

// La API pide al menos 12 caracteres.
const LONGITUD_MINIMA_CLAVE = 12;

const claseCampo = "w-full h-10 rounded-[7px] border border-border-dark bg-surface px-3 text-[14px]";
const claseEtiqueta = "flex flex-col gap-1.5 text-[13px] font-bold text-text-secondary";

export default function MiContrasenaPage() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetida, setRepetida] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const guardar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (nueva.length < LONGITUD_MINIMA_CLAVE) {
      setMensaje({ tipo: "error", texto: `La contraseña nueva necesita al menos ${LONGITUD_MINIMA_CLAVE} caracteres.` });
      return;
    }
    if (nueva !== repetida) {
      setMensaje({ tipo: "error", texto: "Las dos contraseñas nuevas no coinciden." });
      return;
    }

    setGuardando(true);
    try {
      const res = await fetch(`${API_ENDPOINTS.EDITOR_USUARIOS}/yo/clave`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ actual, nueva }),
      });

      if (!res.ok) {
        // 401 aquí es «la contraseña actual no es correcta», no una sesión caducada.
        const texto = res.status === 401 ? "La contraseña actual no es correcta." : await describeApiError(res, "No se pudo cambiar la contraseña");
        setMensaje({ tipo: "error", texto });
        return;
      }

      setActual("");
      setNueva("");
      setRepetida("");
      setMensaje({ tipo: "ok", texto: "Contraseña cambiada. La próxima vez entra con la nueva." });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Header title="Cambiar mi contraseña" />

      <main className="p-4 md:p-8">
        <form onSubmit={guardar} className="mx-auto flex max-w-[520px] flex-col gap-4 rounded-[10px] bg-surface p-6 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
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

          <label className={claseEtiqueta}>
            Contraseña actual
            <input type="password" autoComplete="current-password" className={claseCampo} value={actual} onChange={(e) => setActual(e.target.value)} required />
          </label>

          <label className={claseEtiqueta}>
            Contraseña nueva
            <input type="password" autoComplete="new-password" className={claseCampo} value={nueva} onChange={(e) => setNueva(e.target.value)} required />
            <span className="text-[12px] font-normal text-text-muted">Al menos {LONGITUD_MINIMA_CLAVE} caracteres.</span>
          </label>

          <label className={claseEtiqueta}>
            Repite la contraseña nueva
            <input type="password" autoComplete="new-password" className={claseCampo} value={repetida} onChange={(e) => setRepetida(e.target.value)} required />
          </label>

          <button
            type="submit"
            disabled={guardando}
            className="h-[42px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
          >
            Cambiar contraseña
          </button>
        </form>
      </main>
    </>
  );
}
