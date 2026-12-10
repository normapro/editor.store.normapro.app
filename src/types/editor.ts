export type ComponentPropType = "text" | "imagen" | "textarea" | "number" | "boolean" | "stringList" | "json";

export interface ComponentPropDefinition {
  key: string;
  label: string;
  type: ComponentPropType;
  required?: boolean;
  defaultValue?: unknown;
}

export interface ComponentLibraryItem {
  type: string;
  label: string;
  description?: string;
  image?: string;
  defaultData?: Record<string, unknown>;
  propsSchema?: ComponentPropDefinition[];
}

export interface CampoEsquema<T> {
  name: keyof T;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "time" | "select" | "multiselect" | "paragraphs" | "contenido_informe" | "indice_informe" | "autores_informe" | "componentes_json" | "html" | "galeria" | "evento" | "imagen";
  options?: Array<string | { label: string; value: string | number }>; // Solo para selects y multiselects
  ayuda?: string; // Texto corto bajo la etiqueta
  componentLibrary?: ComponentLibraryItem[];
  soloAlCrear?: boolean; // Editable solo en el alta; al editar se muestra deshabilitado
}

// Lo que recibe una pantalla que pinta sus propios campos dentro de Editor (p. ej. la noticia sobre la página).
// La carga, el guardado y las fechas siguen en Editor.
export interface ContextoCampos<T> {
  valor: (name: keyof T) => unknown;
  texto: (name: keyof T) => string;
  cambiar: (name: keyof T, value: unknown) => void;
  bloqueado: (name: keyof T) => boolean;
  campo: (name: keyof T) => CampoEsquema<T> | undefined;
  esNuevo: boolean;
}

export interface RecursoConfig<T> {
  key: string;
  endpoint: string;
  plural: string;
  singular: string;
  columnaPrincipal: keyof T;
  idFields?: Array<keyof T | string>;
  extractList?: (payload: unknown) => T[];
  getItemId?: (item: T, index: number) => number | string;
  esquema: CampoEsquema<T>[];
}