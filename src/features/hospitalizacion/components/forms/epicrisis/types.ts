// Equivalente exacto a la Enumeration de C#
export type TipoAntecedenteId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const TIPO_ANTECEDENTE_MAP: Record<TipoAntecedenteId, string> = {
  1: 'Patológico',
  2: 'Quirúrgico',
  3: 'Familiares',
  4: 'Inmunoalérgico',
  5: 'Perinatales',
  6: 'Fisiológico',
  7: 'Otros'
};

export interface Antecedente {
  tipoAntecedente: TipoAntecedenteId;
  descripcion: string;
}

export interface EnfermedadActualData {
  descripcion: string;
  examenFisico: string;
  examenAuxiliar: string;
  evolucionTratamiento: string;
}

export interface AntecedentesEnfermedadState {
  antecedentes: Antecedente[];
  enfermedadActual: EnfermedadActualData;
}

export interface DiagnosticoItem {
  id: string;
  codigoCie10: string;
  descripcion: string;
}

export interface DiagnosticoCie10 {
  codigoCie10: string;
  descripcion: string;
}

export interface ApiResponseDiagnosticos {
  success: boolean;
  message: string;
  data: DiagnosticoCie10[];
}

export interface ConstantesVitales {
  peso: string;
  talla: string;
  fc: string;
  fr: string;
  temperatura: string;
  presionArterial: string;
  observaciones: string;
}

export interface ExamenIngresoState {
  constantesVitales: ConstantesVitales;
  diagnosticosIngreso: DiagnosticoCie10[]; // Lista de diagnósticos seleccionados
  diagnosticosNutricionales: string[]; // Lista simple de textos para diagnóstico nutricional
}

export interface InterconsultaItem {
  id: string;
  fecha: string;
  especialidad: string;
  conclusion: string;
}

export interface TratamientoItem {
  id: string;
  medicamento: string;
  dosis: string;
  via: string;
  tiempo: string;
}

export interface ProcedimientoItem {
  id: string;
  procedimiento: string;
  codigoCpts: string;
}

export interface TrasladoServicio {
  servicio: string;
  fechaIngresoServicio: string;
  horaIngresoServicio: string;
}

export interface FiliacionTiemposData {
  procedencia: string;
  horaProcedencia: string;
  fechaIngresoInsn: string;
  horaIngresoInsn: string;
  historialServicios: TrasladoServicio[];
  fechaAlta: string;
  fechaEgreso: string;
  horaEgreso: string;
  estadiaTotalDias: number;
}

export interface EpicrisisFormData {
  // Sección 4: Evolución
  descripcionEvolucion: string;

  // Sección 6: Egreso fijos
  condicionEgreso: string;
  tipoAlta: string;
  pronostico: string;
  pendientes: string;
  indicacionesAlta: string;

  // Sección 7: Firmas nombres
  firmaInternoNombre: string;
  firmaResidenteNombre: string;
  firmaTratanteNombre: string;
}

export const PEDIATRIC_CIE10_CATALOG = [
  { codigoCie10: 'A090', descripcion: 'GASTROENTERITIS Y COLITIS DE ORIGEN INFECCIOSO NO ESPECIFICADO' },
  { codigoCie10: 'A099', descripcion: 'GASTROENTERITIS AGUDA PRESUMIBLEMENTE INFECCIOSA' },
  { codigoCie10: 'E860', descripcion: 'DESHIDRATACION AGUDA POR DEPLECION DE VOLUMEN' },
  { codigoCie10: 'E869', descripcion: 'DESHIDRATACION O VOLUMEN INSUFICIENTE NO ESPECIFICADO' },
  { codigoCie10: 'J069', descripcion: 'INFECCION AGUDA DE LAS VIAS RESPIRATORIAS SUPERIORES' },
  { codigoCie10: 'J209', descripcion: 'BRONQUITIS AGUDA NO ESPECIFICADA' },
  { codigoCie10: 'J219', descripcion: 'BRONQUIOLITIS AGUDA NO ESPECIFICADA' },
  { codigoCie10: 'K529', descripcion: 'GASTROENTERITIS Y COLITIS NO INFECCIOSA NO ESPECIFICADA' },
  { codigoCie10: 'R509', descripcion: 'FIEBRE DE ORIGEN DESCONOCIDO O NO ESPECIFICADO' },
  { codigoCie10: 'E440', descripcion: 'DESNUTRICION PROTEICOCALORICA MODERADA' },
  { codigoCie10: 'E441', descripcion: 'DESNUTRICION PROTEICOCALORICA LEVE' },
  { codigoCie10: 'E669', descripcion: 'OBESIDAD NO ESPECIFICADA' }
];

export interface ProcedimientoCpts {
  codigo?: string;       // Código del catálogo CPTS (compatibilidad fallback)
  procedimiento?: string; // Descripción del procedimiento ejecutado (compatibilidad fallback)
  codigoCpm?: string;    // Código del catálogo de .NET real
  descripcion?: string;  // Descripción del catálogo de .NET real
}

export interface ApiResponseProcedimientos {
  success: boolean;
  message: string;
  data: ProcedimientoCpts[];
}

export const PEDIATRIC_CPTS_CATALOG: ProcedimientoCpts[] = [
  { codigo: '36000', procedimiento: 'COLOCACION DE VIA ENDOVENOSA PERIFERICA' },
  { codigo: '94640', procedimiento: 'INHALACION TERAPEUTICA POR NEBULIZACION' },
  { codigo: '36415', procedimiento: 'EXTRACCION DE SANGRE VENOSA PERIFERICA' },
  { codigo: '51701', procedimiento: 'COLOCACION DE SONDA VESICAL TEMP' },
  { codigo: '36591', procedimiento: 'ACCESO A DISPOSITIVO DE ACCESO VENOSO CENTRAL IMPLANTADO PARA EXTRACCION DE MUESTRAS DE SANGRE' },
  { codigo: '99201', procedimiento: 'CONSULTA DE MEDICINA FISICA Y REHABILITACION (APLICADO EN SALA)' },
  { codigo: '96360', procedimiento: 'INFUSION ENDOVENOSA DE HIDRATACION' },
  { codigo: '31500', procedimiento: 'INTUBACION DE VIA AEREA EN EMERGENCIA' },
  { codigo: '36430', procedimiento: 'TRANSFUSION DE SANGRE O COMPONENTES SANGUINEOS' },
  { codigo: '99211', procedimiento: 'CONSULTA CONSULTORIO EXTERNO PEDIATRIA' }
];

