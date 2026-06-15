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
