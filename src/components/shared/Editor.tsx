import { useEffect, useState, type ReactNode } from 'react';
import type { CampoEsquema, ContextoCampos } from '../../types/editor';
import { authHeaders, getEditorToken } from '../../auth/session';
import { ParagraphsEditor } from '../campos/ParagraphsEditor';
import { Multiselect } from '../campos/Multiselect';
import { ContenidoInforme } from '../campos/ContenidoInforme';
import { IndiceInformeEditor } from '../campos/IndiceInformeEditor';
import { AutoresInformeEditor } from '../campos/AutoresInformeEditor';
import { ComponentesJsonEditor } from '../campos/ComponentesJsonEditor';
import { describeApiError } from './apiError';
import { HtmlEditor } from '../campos/HtmlEditor';
import { GaleriaEditor } from '../campos/GaleriaEditor';
import { EventoEditor } from '../campos/EventoEditor';
import CampoImagen from '../campos/CampoImagen';

interface EditorProps<T extends object> {
  endpoint: string;
  saveEndpoint?: string;
  fields: CampoEsquema<T>[];
  idEdicion: number | string | null;
  onCerrar: () => void;
  onGuardado?: () => void;
  extraBeforeActions?: ReactNode;
  // Claves leidas en el GET que no estan en el formulario pero se reenvian en el PUT
  // porque la API hace un UPDATE completo y, si faltan, las pone a null (p. ej. contenidos/componentes).
  preserveFields?: string[];
  // Si se indica, la pantalla pinta sus propios campos en lugar de la lista genérica.
  renderCampos?: (contexto: ContextoCampos<T>) => ReactNode;
}

export function Editor<T extends object>({ endpoint, saveEndpoint, fields, idEdicion, onCerrar, onGuardado, extraBeforeActions, preserveFields, renderCampos }: EditorProps<T>) {
  const [formData, setFormData] = useState<Partial<T>>({});
  const [hasError, setHasError] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);

  // Fecha en hora local (como la hora, que se lee con getHours): si se cortara la cadena UTC,
  // una fecha guardada a primera hora se mostraria (y se volveria a guardar) con un dia menos.
  const toLocalDateString = (date: Date): string => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const extractDateFromValue = (value: unknown): string | null => {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();

      // Fecha con hora y zona (p. ej. "2026-05-09T22:00:00.000Z"): se pasa a la fecha local.
      if (/\d{2}:\d{2}/.test(trimmed) && /(Z|[+-]\d{2}:?\d{2})$/i.test(trimmed)) {
        const parsedWithZone = new Date(trimmed);
        if (!Number.isNaN(parsedWithZone.getTime())) {
          return toLocalDateString(parsedWithZone);
        }
      }

      // Sin zona ("2026-05-10" o "2026-05-10 10:00:00"): ya es la fecha local, se toma tal cual.
      const isoLike = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
      if (isoLike) {
        return isoLike[1];
      }

      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        return toLocalDateString(parsed);
      }

      return null;
    }

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return toLocalDateString(value);
    }

    return null;
  };

  const extractTimeFromValue = (value: unknown): string | null => {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      const directTime = trimmed.match(/(\d{2}:\d{2})(?::\d{2})?$/);
      if (directTime) {
        return directTime[1];
      }

      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        const hh = String(parsed.getHours()).padStart(2, '0');
        const mm = String(parsed.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
      }

      return null;
    }

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      const hh = String(value.getHours()).padStart(2, '0');
      const mm = String(value.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    }

    return null;
  };

  useEffect(() => {
    if (idEdicion === null) {
      setFormData({});
      setHasError(false);
      setLoadError(false);
      setLoading(false);
      return;
    }

    setHasError(false);
    setLoadError(false);
    setLoading(true);

    fetch(`${endpoint}/${idEdicion}`, { headers: authHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error('fetch_failed');
        return res.json();
      })
      .then((data) => {
        const normalizedData = { ...(data as Record<string, unknown>) };

        for (const campo of fields) {
          if (campo.type !== 'time') {
            continue;
          }

          const key = String(campo.name);
          if (normalizedData[key] !== undefined && normalizedData[key] !== null && String(normalizedData[key]).trim() !== '') {
            continue;
          }

          if (key === 'hora') {
            const fallbackTime = extractTimeFromValue(normalizedData.fecha);
            if (fallbackTime) {
              normalizedData[key] = fallbackTime;
            }
          }
        }

        setFormData(normalizedData as Partial<T>);
        setLoading(false);
      })
      .catch(() => {
        // Sin datos cargados no se puede guardar: un PUT con el formulario vacio vaciaria el registro.
        setLoadError(true);
        setLoading(false);
      });
  }, [endpoint, idEdicion]);

  const handleChange = (field: keyof T, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value as unknown as T[keyof T],
    }));
  };

  const getFieldValue = (field: keyof T): unknown => {
    const record = formData as Record<string, unknown>;
    const key = String(field);

    if (record[key] !== undefined) {
      return record[key];
    }

    const snakeKey = key.replace(/[A-Z]/g, (match) => `_${match.toLowerCase()}`);
    if (record[snakeKey] !== undefined) {
      return record[snakeKey];
    }

    const camelKey = key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
    if (record[camelKey] !== undefined) {
      return record[camelKey];
    }

    return undefined;
  };

  // Valor del campo como texto para un input (fechas y horas en hora local, listas separadas por comas).
  const textoDeCampo = (campo: CampoEsquema<T>): string => {
    const valorActual = getFieldValue(campo.name);

    if (valorActual === null || valorActual === undefined) {
      if (campo.type === 'time') {
        const fallbackTime = extractTimeFromValue((formData as Record<string, unknown>).fecha);
        return fallbackTime ?? '';
      }

      return '';
    }

    if (campo.type === 'date') {
      return extractDateFromValue(valorActual) ?? '';
    }

    if (campo.type === 'time') {
      const timePart = extractTimeFromValue(valorActual);
      if (timePart) {
        return timePart;
      }

      const fallbackTime = extractTimeFromValue((formData as Record<string, unknown>).fecha);
      return fallbackTime ?? '';
    }

    if (typeof valorActual === 'string' || typeof valorActual === 'number') {
      return String(valorActual);
    }

    if (Array.isArray(valorActual)) {
      if (campo.type === 'textarea') {
        try {
          return JSON.stringify(valorActual, null, 2);
        } catch {
          return '';
        }
      }

      return valorActual
        .map((item) => String(item).trim())
        .filter((item) => item.length > 0)
        .join(',');
    }

    try {
      return campo.type === 'textarea'
        ? JSON.stringify(valorActual, null, 2)
        : JSON.stringify(valorActual);
    } catch {
      return '';
    }
  };

  // Los espacios duros (&nbsp;) que mete el editor impiden que el texto del prologo haga saltos de linea en la web:
  // se cambian por espacios normales. No se colapsan el resto de espacios ni saltos para no alterar el HTML.
  const cleanContenidoInforme = (data: any) => {
    if (!Array.isArray(data)) return data;

    return data.map((item) => ({
      ...item,
      content: item.content
        ?.replace(/&nbsp;/g, ' ')
        .replace(/\u00A0/g, ' ')
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Evita el doble envio (doble clic crearia dos registros en el alta).
    if (loading || loadError || saving) return;
    setSaving(true);
    setHasError(false);

    const metodo = idEdicion !== null ? 'PUT' : 'POST';
    const inferredWriteBase = endpoint.includes('/v1/store/')
      ? endpoint.replace('/v1/store/', '/v1/editor/store/')
      : endpoint;
    const writeBase = saveEndpoint ?? inferredWriteBase;
    const url = idEdicion !== null ? `${writeBase}/${idEdicion}` : writeBase;
    const token = getEditorToken();

    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // Enviar solo los campos configurados para evitar sobrescribir con propiedades ocultas del GET.
    const cleanedFormData = fields.reduce<Record<string, unknown>>((acc, campo) => {
      acc[String(campo.name)] = getFieldValue(campo.name);
      return acc;
    }, {});

    // Al editar, reenviar las claves indicadas tal como llegaron en el GET para que el UPDATE completo no las vacie.
    if (idEdicion !== null && preserveFields) {
      const loaded = formData as Record<string, unknown>;
      for (const key of preserveFields) {
        if (!(key in cleanedFormData) && Object.prototype.hasOwnProperty.call(loaded, key)) {
          cleanedFormData[key] = loaded[key];
        }
      }
    }

    const hasFechaField = fields.some((campo) => String(campo.name) === 'fecha');
    const hasHoraField = fields.some((campo) => String(campo.name) === 'hora');

    // Las fechas sin hora se envian como YYYY-MM-DD en hora local, no con la zona en la que llegaron del GET.
    for (const campo of fields) {
      const key = String(campo.name);
      if (campo.type !== 'date' || (key === 'fecha' && hasHoraField)) {
        continue;
      }

      const normalizedDate = extractDateFromValue(cleanedFormData[key]);
      if (normalizedDate) {
        cleanedFormData[key] = normalizedDate;
      }
    }

    if (hasFechaField && hasHoraField) {
      const fechaRaw = cleanedFormData.fecha;
      const horaRaw = cleanedFormData.hora;

      const normalizedDate = extractDateFromValue(fechaRaw);
      const normalizedTime = extractTimeFromValue(horaRaw) ?? extractTimeFromValue(fechaRaw);

      if (normalizedDate) {
        cleanedFormData.fecha = `${normalizedDate} ${normalizedTime ?? '00:00'}:00`;
      }

      delete cleanedFormData.hora;
    }

    if (cleanedFormData["prologo"]) {
      cleanedFormData["prologo"] = cleanContenidoInforme(cleanedFormData["prologo"]);
    }

    // Enviar la solicitud al backend
    try {
      const res = await fetch(url, {
        method: metodo,
        headers,
        body: JSON.stringify(cleanedFormData),
      });

      if (!res.ok) {
        setSaveErrorMsg(await describeApiError(res, 'Error al guardar'));
        setHasError(true);
        return;
      }

      onGuardado?.();
      onCerrar();
    } catch {
      setSaveErrorMsg(null);
      setHasError(true);
    } finally {
      setSaving(false);
    }
  };

  const esBloqueado = (name: keyof T): boolean =>
    Boolean(fields.find((campo) => campo.name === name)?.soloAlCrear) && idEdicion !== null;

  const contexto: ContextoCampos<T> = {
    valor: getFieldValue,
    texto: (name) => {
      const campo = fields.find((item) => item.name === name);
      return campo ? textoDeCampo(campo) : String(getFieldValue(name) ?? '');
    },
    cambiar: (name, value) => handleChange(name, value),
    bloqueado: esBloqueado,
    campo: (name) => fields.find((item) => item.name === name),
    esNuevo: idEdicion === null,
  };

  const botones = (
    <>
      <button type="submit" disabled={loading || loadError || saving} className="h-[42px] rounded-[10px] bg-accent px-5 text-[14px] font-extrabold text-white hover:brightness-[1.18] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Guardando...' : 'Guardar'}</button>
      <button type="button" onClick={onCerrar} className="h-[42px] rounded-[10px] border border-accent bg-surface px-5 text-[14px] font-extrabold text-text-primary hover:bg-surface-hover cursor-pointer">Cancelar</button>
    </>
  );

  const avisos = (
    <>
      {loadError && <div role="alert" className="rounded-[10px] border-l-4 border-danger bg-[#fce8ef] px-4 py-3 text-[14px] font-bold">No se pudo cargar el registro.</div>}
      {hasError && <div role="alert" className="rounded-[10px] border-l-4 border-danger bg-[#fce8ef] px-4 py-3 text-[14px] font-bold">{saveErrorMsg ?? 'Error al guardar.'}</div>}
    </>
  );

  if (renderCampos) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        {avisos}
        {loading ? <p className="text-[14px] text-text-muted">Cargando…</p> : renderCampos(contexto)}
        {extraBeforeActions}
        <div className="sticky bottom-0 z-10 flex gap-2 rounded-[10px] border border-border bg-surface px-6 py-4 shadow-[0_-4px_16px_rgba(1,13,61,0.06)]">
          {botones}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[10px] bg-surface p-6 md:p-8 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
      <h3 className="text-[20px] font-extrabold text-text-primary">{idEdicion !== null ? 'Editar registro' : 'Crear registro'}</h3>

      {avisos}

      {fields.map((campo) => {
        const valorActual = getFieldValue(campo.name);
        const safeString = textoDeCampo(campo);

        const bloqueado = esBloqueado(campo.name);

        return (
          <div key={String(campo.name)} className="flex flex-col gap-1.5">
            <label className="text-[15px] font-bold text-text-primary">{campo.label}</label>
            {bloqueado && <span className="text-[13px] text-text-muted">Solo se puede indicar al crear el registro.</span>}
            {campo.ayuda && <p className="text-[13px] leading-relaxed text-text-muted">{campo.ayuda}</p>}
            {campo.type === 'textarea' ? (
              <textarea
                className="min-h-[110px] py-2 leading-relaxed rounded-[7px] border border-border-dark bg-surface px-3 text-[15px] text-text-primary disabled:bg-surface-alt disabled:opacity-60"
                value={safeString}
                disabled={bloqueado}
                onChange={(e) => handleChange(campo.name, e.target.value)}
              />
            ) : campo.type === 'select' ? (
              <select
                className="h-[42px] rounded-[7px] border border-border-dark bg-surface px-3 text-[15px] text-text-primary disabled:bg-surface-alt disabled:opacity-60"
                value={safeString}
                disabled={bloqueado}
                onChange={(e) => handleChange(campo.name, e.target.value)}
              >
                <option value="">Selecciona una opción</option>
                {(campo.options ?? []).map((option: any, index: number) => {
                  const valor = typeof option === 'object' ? option.value : option;
                  const etiqueta = typeof option === 'object' ? option.label : option;

                  return (
                    <option key={valor ?? index} value={valor}>
                      {etiqueta}
                    </option>
                  );
                })}
              </select>
            ) : campo.type === 'multiselect' ? (
              <Multiselect
                value={valorActual as string | string[]}
                options={campo.options ?? []}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'paragraphs' ? (
              <ParagraphsEditor
                value={Array.isArray(valorActual) ? (valorActual as string[]) : []}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'contenido_informe' ? (
              <ContenidoInforme
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'indice_informe' ? (
              <IndiceInformeEditor
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'autores_informe' ? (
              <AutoresInformeEditor
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'html' ? (
              <HtmlEditor
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'galeria' ? (
              <GaleriaEditor
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'evento' ? (
              <EventoEditor
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'imagen' ? (
              <CampoImagen
                value={safeString}
                disabled={bloqueado}
                ariaLabel={campo.label}
                onChange={(newValue) => handleChange(campo.name, newValue)}
              />
            ) : campo.type === 'componentes_json' ? (
              <ComponentesJsonEditor
                value={valorActual}
                onChange={(newValue) => handleChange(campo.name, newValue)}
                library={campo.componentLibrary ?? []}
              />
            ) : (
              <input
                type={campo.type}
                className="h-[42px] rounded-[7px] border border-border-dark bg-surface px-3 text-[15px] text-text-primary disabled:bg-surface-alt disabled:opacity-60"
                value={safeString}
                disabled={bloqueado}
                onChange={(e) => handleChange(campo.name, e.target.value)}
              />
            )}
          </div>
        );
      })}

      {extraBeforeActions}

      <div className="sticky bottom-0 z-10 -mx-6 md:-mx-8 -mb-6 md:-mb-8 flex gap-2 rounded-b-[10px] border-t border-border bg-surface px-6 md:px-8 py-4">
        {botones}
      </div>
    </form>
  );
}