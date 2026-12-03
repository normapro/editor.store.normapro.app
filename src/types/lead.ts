// Lead (contacto web) tal como lo devuelve GET /v1/editor/store/leads. Solo lectura.
export interface Lead {
  id: number;
  fecha_envio: string;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string | null;
  empresa: string | null;
  cargo: string | null;
  pais: string | null;
  n_empleados: string | null;
  origen_ruta: string;
  consulta: string | null;
  interes: string | null;
  interes_tipo: string | null;
  interes_sector: string | null;
  acepta_marketing: boolean;
  acepta_contacto: boolean;
}

// Una pagina del listado de leads.
export interface LeadsPagina {
  leads: Lead[];
  total: number;
  page: number;
  maxItems: number;
}
