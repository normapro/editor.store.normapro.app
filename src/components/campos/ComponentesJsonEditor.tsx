import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from "lucide-react";
import type { ComponentLibraryItem, ComponentPropDefinition, ComponentPropType } from "../../types/editor";
import { DesgraneListEditor } from "./listEditors/DesgraneListEditor";
import { LIST_EDITOR_REGISTRY } from "./listEditors/registry";
import CampoImagen from "./CampoImagen";

type Bloque = {
  id: number | string;
  tipo: string;
  data: Record<string, unknown>;
};

interface ComponentesJsonEditorProps {
  value: unknown;
  onChange: (newValue: Bloque[]) => void;
  library: ComponentLibraryItem[];
}

interface FormField {
  key: string;
  label: string;
  type: ComponentPropType;
  value: unknown;
  required?: boolean;
}

function parseBloques(value: unknown): Bloque[] {
  const source = (() => {
    if (Array.isArray(value)) return value;

    if (typeof value === "string" && value.trim() !== "") {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    return [];
  })();

  return source.map((item: any, index: number) => ({
    id: item?.id ?? index + 1,
    tipo: String(item?.tipo ?? "").trim(),
    data: item?.data && typeof item.data === "object" && !Array.isArray(item.data) ? item.data : {},
  }));
}

function getNextId(bloques: Bloque[]): number {
  const maxId = bloques.reduce((acc, item) => {
    const maybeNumber = Number(item.id);
    return Number.isFinite(maybeNumber) ? Math.max(acc, maybeNumber) : acc;
  }, 0);

  return maxId + 1;
}

function toPrettyLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (char) => char.toUpperCase())
    .trim();
}

function inferFieldType(value: unknown): ComponentPropType {
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";

  if (Array.isArray(value)) {
    const allStrings = value.every((item) => typeof item === "string");
    return allStrings ? "stringList" : "json";
  }

  if (value && typeof value === "object") {
    return "json";
  }

  if (typeof value === "string") {
    return value.length > 120 || value.includes("\n") ? "textarea" : "text";
  }

  return "text";
}

function buildFieldsFromSchema(schema: ComponentPropDefinition[], data: Record<string, unknown>): FormField[] {
  return schema.map((field) => ({
    key: field.key,
    label: field.label,
    type: field.type,
    required: field.required,
    value:
      data[field.key] ??
      field.defaultValue ??
      (field.type === "boolean" ? false : field.type === "number" ? 0 : field.type === "json" ? {} : ""),
  }));
}

function pickDataBySchema(schema: ComponentPropDefinition[], data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  for (const field of schema) {
    const rawValue = data[field.key] ?? field.defaultValue;
    out[field.key] = normalizeFieldValue(field.type, rawValue);
  }

  return out;
}

function buildFieldsFromData(data: Record<string, unknown>): FormField[] {
  return Object.entries(data).map(([key, value]) => ({
    key,
    label: toPrettyLabel(key),
    type: inferFieldType(value),
    value,
  }));
}

function parseJsonValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === "") return null;

  try {
    return JSON.parse(trimmed);
  } catch {
    return raw;
  }
}

function normalizeFieldValue(fieldType: ComponentPropType, rawValue: unknown): unknown {
  if (fieldType === "boolean") {
    return Boolean(rawValue);
  }

  if (fieldType === "number") {
    const num = Number(rawValue);
    return Number.isFinite(num) ? num : 0;
  }

  if (fieldType === "stringList") {
    if (Array.isArray(rawValue)) {
      return rawValue.map((item) => String(item));
    }

    return String(rawValue ?? "")
      .split("\n")
      .map((line) => line.replace(/\r/g, ""))
      .filter((line) => line.trim().length > 0);
  }

  if (fieldType === "json") {
    if (typeof rawValue === "string") {
      return parseJsonValue(rawValue);
    }
    return rawValue;
  }

  return String(rawValue ?? "");
}

// Texto corto para reconocer el bloque en la lista: su título o el primer texto que tenga.
function resumenBloque(data: Record<string, unknown>): string {
  const texto = (valor: unknown): string => {
    if (typeof valor === "string") return valor.trim();
    if (Array.isArray(valor)) {
      const primero = valor.find((v) => typeof v === "string" && v.trim());
      return typeof primero === "string" ? primero.trim() : "";
    }
    return "";
  };
  for (const clave of ["title", "titulo", "mainTitle", "claim", "subtitle", "pragma", "description"]) {
    const valor = texto(data[clave]);
    if (valor) return valor;
  }
  // Los campos de aspecto (fondo, tipo de imagen) no sirven para reconocer el bloque.
  for (const [clave, valor] of Object.entries(data)) {
    if (/^(background|img|image|imagen|video|url|theme|variant|align|layout)/i.test(clave)) continue;
    const t = texto(valor);
    if (t && !/^(https?:|\/)|\.(png|jpe?g|webp|svg|json)$/i.test(t)) return t;
  }
  return "";
}

const CAMPO = "w-full rounded-[7px] border border-border-dark bg-surface px-3 text-[14px] text-text-primary";

export function ComponentesJsonEditor({ value, onChange, library }: ComponentesJsonEditorProps) {
  const bloques = useMemo(() => parseBloques(value), [value]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [jsonDraft, setJsonDraft] = useState("{}");
  const [galeriaAbierta, setGaleriaAbierta] = useState(false);

  useEffect(() => {
    if (bloques.length === 0) {
      setSelectedIndex(0);
      setFields([]);
      setJsonDraft("{}");
      setFormError(null);
      return;
    }

    if (selectedIndex > bloques.length - 1) {
      setSelectedIndex(bloques.length - 1);
      return;
    }

    const selectedData = bloques[selectedIndex]?.data ?? {};
    const selectedType = bloques[selectedIndex]?.tipo ?? "";
    const schema = library.find((item) => item.type === selectedType)?.propsSchema;

    setFields(schema && schema.length > 0 ? buildFieldsFromSchema(schema, selectedData) : buildFieldsFromData(selectedData));
    setJsonDraft(JSON.stringify(selectedData, null, 2));
    setFormError(null);
  }, [bloques, selectedIndex, library]);

  const selected = bloques[selectedIndex];
  const selectedLibraryItem = useMemo(
    () => (selected ? library.find((item) => item.type === selected.tipo) : undefined),
    [library, selected]
  );
  const selectedSchema = selectedLibraryItem?.propsSchema;
  const hasFixedSchema = Boolean(selectedSchema && selectedSchema.length > 0);
  const filteredLibrary = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return library;

    return library.filter((item) => {
      const haystack = `${item.label} ${item.type} ${item.description ?? ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [library, searchTerm]);

  const nombreDe = (tipo: string) => library.find((item) => item.type === tipo)?.label ?? (tipo || "Sin tipo");

  const updateBloque = (index: number, patch: Partial<Bloque>) => {
    const next = [...bloques];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const commitFieldsToSelected = (nextFields: FormField[]) => {
    if (!selected) return;

    const data: Record<string, unknown> = {};
    let invalidJsonLabel: string | null = null;

    for (const field of nextFields) {
      const safeKey = field.key.trim();
      if (!safeKey) continue;

      // Un campo json con texto que no es JSON valido no se guarda como texto: se avisa y no se confirma nada.
      // (Si es el valor ya guardado sin tocar, se deja como estaba.)
      if (
        field.type === "json" &&
        typeof field.value === "string" &&
        field.value.trim() !== "" &&
        field.value !== selected.data[safeKey]
      ) {
        try {
          data[safeKey] = JSON.parse(field.value);
        } catch {
          invalidJsonLabel = field.label;
        }
        continue;
      }

      data[safeKey] = normalizeFieldValue(field.type, field.value);
    }

    if (invalidJsonLabel !== null) {
      setFormError(`JSON inválido en "${invalidJsonLabel}": corrígelo para que se guarden los cambios. Revisa llaves, comas y comillas.`);
      return;
    }

    // Con esquema fijo se conservan las claves de data que no estan en el esquema.
    updateBloque(selectedIndex, { data: hasFixedSchema ? { ...selected.data, ...data } : data });
  };

  // Un bloque nuevo o duplicado va justo debajo del elegido (o al final si no hay ninguno).
  const insertarDespues = (nuevo: Bloque) => {
    const posicion = bloques.length === 0 ? 0 : selectedIndex + 1;
    const merged = [...bloques.slice(0, posicion), nuevo, ...bloques.slice(posicion)];
    onChange(merged);
    setSelectedIndex(posicion);
  };

  const addFromLibrary = (item: ComponentLibraryItem) => {
    insertarDespues({ id: getNextId(bloques), tipo: item.type, data: { ...(item.defaultData ?? {}) } });
    setGaleriaAbierta(false);
    setSearchTerm("");
  };

  const duplicarBloque = (index: number) => {
    const original = bloques[index];
    const copia: Bloque = { id: getNextId(bloques), tipo: original.tipo, data: JSON.parse(JSON.stringify(original.data)) };
    const merged = [...bloques.slice(0, index + 1), copia, ...bloques.slice(index + 1)];
    onChange(merged);
    setSelectedIndex(index + 1);
  };

  const removeBloque = (index: number) => {
    const merged = bloques.filter((_, i) => i !== index);
    onChange(merged);

    if (merged.length === 0) {
      setSelectedIndex(0);
      return;
    }

    setSelectedIndex((prev) => Math.min(prev, merged.length - 1));
  };

  const moveBloque = (from: number, to: number) => {
    if (to < 0 || to >= bloques.length) return;

    const merged = [...bloques];
    const [moved] = merged.splice(from, 1);
    merged.splice(to, 0, moved);
    onChange(merged);
    setSelectedIndex(to);
  };

  const updateField = (fieldIndex: number, value: unknown, shouldCommit: boolean = true) => {
    const next = [...fields];
    next[fieldIndex] = { ...next[fieldIndex], value };
    setFields(next);

    if (shouldCommit) {
      commitFieldsToSelected(next);
    }
  };

  const commitJsonDraft = () => {
    if (!selected) return;

    try {
      const parsed = JSON.parse(jsonDraft);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        setFormError("El campo data debe ser un objeto JSON.");
        return;
      }

      // Con esquema se normalizan sus campos, pero se conservan las demas claves escritas en el JSON.
      const safeData =
        hasFixedSchema && selectedSchema
          ? { ...(parsed as Record<string, unknown>), ...pickDataBySchema(selectedSchema, parsed as Record<string, unknown>) }
          : (parsed as Record<string, unknown>);

      updateBloque(selectedIndex, { data: safeData });
      setFields(
        hasFixedSchema && selectedSchema
          ? buildFieldsFromSchema(selectedSchema, safeData)
          : buildFieldsFromData(safeData)
      );
      setFormError(null);
    } catch {
      setFormError("JSON inválido. Revisa llaves, comas y comillas.");
    }
  };

  const accionBase = "grid h-8 w-8 place-items-center rounded-[7px] text-text-muted cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed";
  const accion = `${accionBase} hover:bg-surface-hover hover:text-text-primary`;

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
      <section aria-label="Bloques de la página" className="flex-1 min-w-0 rounded-[10px] border border-border bg-surface p-4 md:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-[16px] font-extrabold text-text-primary">La página, de arriba abajo</h4>
          <span className="text-[13px] text-text-muted">{bloques.length} {bloques.length === 1 ? "bloque" : "bloques"}</span>
        </div>
        <p className="text-[13px] text-text-muted">Pulsa un bloque para editarlo a la derecha. Los cambios se guardan con «Guardar».</p>

        {bloques.length === 0 ? (
          <p className="rounded-[10px] bg-surface-alt px-4 py-6 text-center text-[14px] text-text-muted">La página no tiene bloques todavía.</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {bloques.map((bloque, index) => {
              const activo = selectedIndex === index;
              const resumen = resumenBloque(bloque.data);
              return (
                <li
                  key={`bloque-${bloque.id}-${index}`}
                  className={`group flex items-start gap-3 rounded-[10px] border p-3 transition-shadow ${activo ? "border-transparent shadow-[0_0_0_2px_#00b2e3] bg-surface" : "border-border bg-surface hover:bg-surface-alt"}`}
                >
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-hover text-[12px] font-extrabold text-text-muted">{index + 1}</span>
                  <button type="button" onClick={() => setSelectedIndex(index)} aria-current={activo ? "true" : undefined} className="flex-1 min-w-0 text-left cursor-pointer">
                    <span className="block text-[15px] font-extrabold text-text-primary">{nombreDe(bloque.tipo)}</span>
                    <span className={`block truncate text-[13px] ${resumen ? "text-text-secondary" : "italic text-text-muted"}`}>{resumen || "Sin texto todavía"}</span>
                  </button>
                  <div className={`flex shrink-0 items-center ${activo ? "" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"}`}>
                    <button type="button" className={accion} onClick={() => moveBloque(index, index - 1)} disabled={index === 0} aria-label="Subir bloque" title="Subir"><ArrowUp size={16} /></button>
                    <button type="button" className={accion} onClick={() => moveBloque(index, index + 1)} disabled={index === bloques.length - 1} aria-label="Bajar bloque" title="Bajar"><ArrowDown size={16} /></button>
                    <button type="button" className={accion} onClick={() => duplicarBloque(index)} aria-label="Duplicar bloque" title="Duplicar"><Copy size={16} /></button>
                    <button
                      type="button"
                      className={`${accionBase} hover:bg-[#fdecee] hover:text-danger`}
                      onClick={() => {
                        if (window.confirm(`Vas a quitar el bloque «${nombreDe(bloque.tipo)}». ¿Continuar?`)) {
                          removeBloque(index);
                        }
                      }}
                      aria-label="Quitar bloque"
                      title="Quitar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <button
          type="button"
          onClick={() => setGaleriaAbierta(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-dashed border-border-dark text-[14px] font-extrabold text-text-primary hover:bg-surface-alt cursor-pointer"
        >
          <Plus size={16} /> Añadir bloque
        </button>
      </section>

      <aside aria-label="Bloque elegido" className="w-full xl:w-[400px] xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto rounded-[10px] border border-border bg-surface p-5 flex flex-col gap-4">
        {!selected ? (
          <p className="text-[14px] text-text-muted">Añade un bloque para empezar.</p>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-extrabold text-[#0b7fa6]">Bloque elegido · {selectedIndex + 1} de {bloques.length}</span>
              <h4 className="text-[20px] font-extrabold text-text-primary">{nombreDe(selected.tipo)}</h4>
              {selectedLibraryItem?.description && <p className="text-[13px] leading-relaxed text-text-muted">{selectedLibraryItem.description}</p>}
              {!hasFixedSchema && <p className="text-[12px] text-text-muted">Este bloque no tiene una lista fija de campos: se editan los que ya trae.</p>}
            </div>

            {!advancedMode ? (
              <div className="flex flex-col gap-4">
                {fields.length === 0 ? (
                  <p className="text-[14px] text-text-muted">Este bloque no tiene campos todavía.</p>
                ) : (
                  fields.map((field, fieldIndex) => {
                    const listEditorKey = `${selected?.tipo}.${field.key}`;
                    const ListEditorComponent = LIST_EDITOR_REGISTRY[listEditorKey];

                    return (
                    <div key={`${field.key}-${fieldIndex}`} className="flex flex-col gap-1.5">
                      <span className="text-[13px] font-bold text-text-primary">
                        {field.label}
                        {field.required ? <span className="ml-1 text-danger">*</span> : null}
                      </span>

                      {field.type === "boolean" ? (
                        <label className="inline-flex items-center gap-2 text-[14px] text-text-primary">
                          <input
                            type="checkbox"
                            checked={Boolean(field.value)}
                            onChange={(e) => updateField(fieldIndex, e.target.checked)}
                          />
                          Activo
                        </label>
                      ) : field.type === "number" ? (
                        <input
                          type="number"
                          className={`${CAMPO} h-10`}
                          value={String(field.value ?? 0)}
                          onChange={(e) => updateField(fieldIndex, e.target.value)}
                        />
                      ) : field.type === "stringList" ? (
                        <>
                          <textarea
                            className={`${CAMPO} min-h-24 py-2 leading-relaxed`}
                            value={
                              Array.isArray(field.value)
                                ? field.value.join("\n")
                                : typeof field.value === "string"
                                  ? field.value
                                  : ""
                            }
                            onChange={(e) => updateField(fieldIndex, e.target.value, false)}
                            onBlur={(e) => {
                              const next = [...fields];
                              next[fieldIndex] = { ...next[fieldIndex], value: e.target.value };
                              setFields(next);
                              commitFieldsToSelected(next);
                            }}
                          />
                          <span className="text-[12px] text-text-muted">Una línea por cada texto.</span>
                        </>
                      ) : field.type === "json" ? (
                        selected?.tipo === "DesgraneSection" && field.key === "list" ? (
                          <DesgraneListEditor
                            value={field.value}
                            onChange={(nextList) => updateField(fieldIndex, nextList, true)}
                          />
                        ) : ListEditorComponent ? (
                          <ListEditorComponent
                            value={field.value}
                            onChange={(nextValue) => updateField(fieldIndex, nextValue, true)}
                          />
                        ) : (
                        <>
                          <textarea
                            className={`${CAMPO} min-h-24 py-2 font-mono text-[13px]`}
                            value={
                              typeof field.value === "string"
                                ? field.value
                                : JSON.stringify(field.value ?? {}, null, 2)
                            }
                            onChange={(e) => updateField(fieldIndex, e.target.value, false)}
                            onBlur={(e) => {
                              const raw = e.target.value;
                              const next = [...fields];
                              next[fieldIndex] = { ...next[fieldIndex], value: raw };
                              setFields(next);

                              const trimmed = raw.trim();
                              if (trimmed === "") {
                                const fallbackValue = Array.isArray(field.value) ? [] : {};
                                updateField(fieldIndex, fallbackValue, true);
                                setFormError(null);
                                return;
                              }

                              try {
                                const parsed = JSON.parse(raw);
                                updateField(fieldIndex, parsed, true);
                                setFormError(null);
                              } catch {
                                setFormError("JSON inválido. Revisa llaves, comas y comillas.");
                              }
                            }}
                          />

                          {selected?.tipo === "CaracteristicasIncorporadas" && field.key === "data" ? (
                            <p className="whitespace-pre-wrap rounded-[7px] bg-surface-alt px-3 py-2 font-mono text-[12px] text-text-muted">
                              {`Ejemplo de objeto en data:
{
  "id_data": 3,
  "title": "Biblioteca de componentes",
  "icon": "fa-grid-2-plus",
  "mainTitle": "Acelera la creación de flujos utilizando componentes predefinidos",
  "subtitle": "Biblioteca de componentes",
  "description": "Crear flujos desde cero puede ser lento y complejo. NormaPro BPM ofrece una biblioteca de componentes predefinidos, como formularios, aprobaciones y notificaciones, que agilizan la creación de flujos.\n\nAhorro de tiempo, flujos consistentes y capacidad de implementar rápidamente nuevas iniciativas.",
  "img": "bibliotecacomponentes.png"
}`}
                            </p>
                          ) : null}
                        </>
                        )
                      ) : field.type === "imagen" ? (
                        <CampoImagen value={String(field.value ?? "")} onChange={(valor) => updateField(fieldIndex, valor)} ariaLabel={field.label} />
                      ) : field.type === "textarea" ? (
                        <textarea
                          className={`${CAMPO} min-h-24 py-2 leading-relaxed`}
                          value={String(field.value ?? "")}
                          onChange={(e) => updateField(fieldIndex, e.target.value)}
                        />
                      ) : (
                        <input
                          type="text"
                          className={`${CAMPO} h-10`}
                          value={String(field.value ?? "")}
                          onChange={(e) => updateField(fieldIndex, e.target.value)}
                        />
                      )}
                    </div>
                  )})
                )}
              </div>
            ) : (
              <textarea
                className={`${CAMPO} min-h-[28rem] resize-y py-2 font-mono text-[13px]`}
                value={jsonDraft}
                onChange={(e) => setJsonDraft(e.target.value)}
                onBlur={commitJsonDraft}
                aria-label="Datos del bloque en JSON"
              />
            )}

            {formError ? <p className="rounded-[7px] bg-[#fdecee] px-3 py-2 text-[13px] text-danger">{formError}</p> : null}

            <button
              type="button"
              className="self-start text-[13px] font-bold text-[#0b7fa6] underline-offset-2 hover:underline cursor-pointer"
              onClick={() => setAdvancedMode((prev) => !prev)}
            >
              {advancedMode ? "Volver a los campos" : "Datos técnicos (para quien programa)"}
            </button>
          </>
        )}
      </aside>

      {galeriaAbierta ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(1,13,61,0.45)] p-4" onClick={() => setGaleriaAbierta(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Añadir un bloque"
            className="flex max-h-[90vh] w-full max-w-5xl flex-col gap-4 rounded-[10px] bg-surface p-5 shadow-[0_8px_32px_rgba(1,13,61,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h5 className="text-[20px] font-extrabold text-text-primary">Añadir un bloque</h5>
                <p className="text-[13px] text-text-muted">{bloques.length === 0 ? "Será el primer bloque de la página." : `Se añade debajo del bloque ${selectedIndex + 1} (${nombreDe(selected?.tipo ?? "")}).`}</p>
              </div>
              <button type="button" onClick={() => setGaleriaAbierta(false)} aria-label="Cerrar" className={accion}><X size={18} /></button>
            </div>
            <input
              type="text"
              autoFocus
              className={`${CAMPO} h-10 shrink-0`}
              placeholder="Buscar bloque por nombre"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="overflow-y-auto pr-1">
              {filteredLibrary.length === 0 ? (
                <p className="rounded-[10px] bg-surface-alt px-4 py-6 text-center text-[14px] text-text-muted">No hay bloques que coincidan con la búsqueda.</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredLibrary.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addFromLibrary(item)}
                      className="flex flex-col gap-2 rounded-[10px] border border-border p-2 text-left hover:shadow-[0_0_0_2px_#00b2e3] cursor-pointer"
                    >
                      {item.image ? (
                        <img src={item.image} alt="" className="h-32 w-full rounded-[7px] bg-surface-alt object-cover object-top" />
                      ) : (
                        <span className="grid h-32 w-full place-items-center rounded-[7px] bg-surface-alt text-[12px] text-text-muted">Sin vista previa</span>
                      )}
                      <span className="px-1 text-[14px] font-extrabold text-text-primary">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
