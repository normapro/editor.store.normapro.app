import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import API_ENDPOINTS from "../../config/api";
import { authHeaders } from "../../auth/session";
import { describeApiError } from "../shared/apiError";
import { subirFichero } from "../shared/subirFichero";

interface PdfInformeEditorProps {
  idInforme: number | string;
}

// PDF del informe: se manda por correo a quien lo pide en «Descargar informe». Se guarda aparte del resto
// del informe (PUT .../informes/:id/pdf), así que no hace falta pulsar «Guardar».
export default function PdfInformeEditor({ idInforme }: PdfInformeEditorProps) {
  const [pdf, setPdf] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);
  const [trabajando, setTrabajando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const selectorRef = useRef<HTMLInputElement>(null);
  const url = `${API_ENDPOINTS.INFORMES_EDITOR}/${idInforme}/pdf`;

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;
    fetch(url, { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) {
          const texto = await describeApiError(res, "No se pudo leer el PDF del informe");
          if (!cancelled) setMensaje({ tipo: "error", texto });
          return;
        }
        const data = (await res.json()) as { pdf: string | null };
        if (!cancelled) setPdf(data.pdf);
      })
      .catch(() => {
        if (!cancelled) setMensaje({ tipo: "error", texto: "No se pudo leer el PDF del informe." });
      })
      .finally(() => {
        if (!cancelled) setCargado(true);
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, [url]);

  const guardar = async (nuevo: string | null, textoOk: string) => {
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ pdf: nuevo }),
    });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await describeApiError(res, "No se pudo guardar el PDF") });
      return;
    }
    setPdf(nuevo);
    setMensaje({ tipo: "ok", texto: textoOk });
  };

  const subir = async (lista: FileList | null) => {
    const fichero = lista?.[0];
    if (!fichero) return;
    if (fichero.type !== "application/pdf") {
      setMensaje({ tipo: "error", texto: "Tiene que ser un PDF." });
      return;
    }

    setTrabajando(true);
    setMensaje(null);
    try {
      const subido = await subirFichero(fichero);
      await guardar(subido.url, "PDF guardado. Quien pida el informe lo recibirá por correo.");
    } catch (e) {
      setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo subir el PDF." });
    } finally {
      setTrabajando(false);
      if (selectorRef.current) selectorRef.current.value = "";
    }
  };

  const quitar = async () => {
    if (!window.confirm("Vas a quitar el PDF de este informe. Quien lo pida recibirá el enlace a la página del informe. ¿Continuar?")) return;
    setTrabajando(true);
    try {
      await guardar(null, "PDF quitado.");
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo conectar con la API." });
    } finally {
      setTrabajando(false);
    }
  };

  return (
    <section aria-label="PDF del informe" className="mt-5 flex flex-col gap-3 rounded-[10px] bg-surface p-6 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[20px] font-extrabold">PDF del informe</h2>
        <p className="text-[13px] text-text-muted">
          Se manda por correo a quien lo pide en «Descargar informe». No se enseña en la web. Se guarda solo, sin pulsar «Guardar».
        </p>
      </div>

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

      {cargado && (
        <div className="flex flex-wrap items-center gap-3">
          {pdf ? (
            <a href={pdf} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[14px] font-bold underline">
              <FileText size={18} aria-hidden="true" />
              Ver el PDF que se manda
            </a>
          ) : (
            <span className="rounded-full bg-[#fce8ef] px-3 py-1 text-[13px] font-extrabold">Sin PDF: quien lo pide recibe el enlace a la página</span>
          )}
          <button
            type="button"
            onClick={() => selectorRef.current?.click()}
            disabled={trabajando}
            className="h-10 rounded-[10px] bg-accent px-4 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:opacity-60"
          >
            {trabajando ? "Subiendo…" : pdf ? "Cambiar el PDF" : "Subir PDF"}
          </button>
          {pdf && (
            <button
              type="button"
              onClick={quitar}
              disabled={trabajando}
              className="h-10 rounded-[10px] border border-border-dark bg-surface px-4 text-[14px] font-bold text-text-muted hover:bg-surface-hover cursor-pointer disabled:opacity-60"
            >
              Quitar
            </button>
          )}
          <input ref={selectorRef} type="file" accept="application/pdf" hidden onChange={(e) => subir(e.target.files)} />
        </div>
      )}
    </section>
  );
}
