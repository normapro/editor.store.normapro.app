// Curso de la Academia, como lo dan /v1/editor/store/cursos (con su estado) y /v1/store/cursos (solo publicados).
export type EstadoCurso = "borrador" | "revision" | "publicado" | "archivado";

export interface Curso {
  id_curso: number;
  slug: string;
  titulo: string;
  materia: string | null;
  resumen: string | null;
  portada: string | null;
  destinatarios: string | null;
  objetivos: string | null;
  programa: string | null;
  docente: string | null;
  docente_bio: string | null;
  modalidad: string | null;
  duracion: string | null;
  evaluacion: string | null;
  certificado: string | null;
  estado: EstadoCurso;
  destacado: boolean;
  orden_destacado: number | null;
  orden: number | null;
  fecha_revision: string | null;
}
