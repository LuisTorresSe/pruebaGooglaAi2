export interface CensoHospitalarioDto {
  pacienteId: string;
  nombreCompleto: string;
  historiaClinica: string;
  tipoPaciente: string;
  edadAnios: number;
  edadMeses: number;
  edadDias: number;
  edadTexto: string;
  servicioActual: string;
  numeroCama: string | null;
  procedencia?: string | null;
  fechaHoraIngreso: string | null;
  episodioAtencionId?: string;
  episodioClinicoId?: string;
}

export interface PacienteDetalleDto {
  pacienteId: string;
  numeroDocumento: string;
  historiaClinica: string;
  fechaNacimiento: string;
  tipoPaciente: string;
  sexo: string;
  nombreCompleto: string;
  numeroSis: string | null;
  edadAnios: number;
  edadMeses: number;
  edadDias: number;
  edadTexto: string;
  servicioActual?: string | null;
  procedencia?: string | null;
}

export interface EpisodioClinicoDetalleDto {
  episodioClinicoId: string;
  fechaYHoraInicio: string;
  fechaYHoraCierre: string | null;
  estado: string; // Ej: 'Abierto', 'Cerrado'
}

export interface HistoriaClinicaDetalleDto {
  paciente: PacienteDetalleDto;
  episodiosClinicos: EpisodioClinicoDetalleDto[];
  episodioAtencionId?: string;
  episodioClinicoId?: string;
}

export type SearchType = 'dni' | 'historiaClinica' | 'nombreCompleto';

export interface HospitalizacionQueryParams {
  Dni?: string;
  HistoriaClinica?: string;
  NombreCompleto?: string;
}

export type HospitalizadosQueryParams = HospitalizacionQueryParams;

