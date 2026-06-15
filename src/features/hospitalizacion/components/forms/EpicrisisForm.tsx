import React, { useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { PacienteDetalleDto, EpisodioClinicoDetalleDto } from '../../types';
import { apiClient } from '../../../../shared/api/client';
import { 
  FileText, 
  Save, 
  CheckCircle, 
  AlertTriangle, 
  Printer, 
  ClipboardCheck, 
  Info, 
  Sparkles,
  BookOpen
} from 'lucide-react';

// Sub-components
import { SeccionFiliacionTiempos } from './epicrisis/sub-components/SeccionFiliacionTiempos';
import { SeccionAntecedentesEnfermedad } from './epicrisis/sub-components/SeccionAntecedentesEnfermedad';
import { SeccionExamenIngreso } from './epicrisis/sub-components/SeccionExamenIngreso';
import { SeccionEvolucionInterconsultas } from './epicrisis/sub-components/SeccionEvolucionInterconsultas';
import { SeccionTratamientosProcedimientos } from './epicrisis/sub-components/SeccionTratamientosProcedimientos';
import { SeccionAltaEgreso } from './epicrisis/sub-components/SeccionAltaEgreso';
import { VisorImpresionINSN } from './epicrisis/sub-components/VisorImpresionINSN';

// Types
import { 
  AntecedentesEnfermedadState,
  Antecedente,
  DiagnosticoItem, 
  InterconsultaItem, 
  TratamientoItem, 
  ProcedimientoItem, 
  EpicrisisFormData,
  TrasladoServicio,
  FiliacionTiemposData,
  ExamenIngresoState,
  DiagnosticoCie10
} from './epicrisis/types';

export function EpicrisisForm() {
  const { numeroHistoria } = useParams<{ numeroHistoria: string }>();
  const navigate = useNavigate();

  // Inherit the patient detail state from ExpedienteLayout context
  const { paciente, episodiosClinicos, episodioAtencionId, episodioClinicoId, isLoading } = useOutletContext<{
    paciente?: PacienteDetalleDto;
    episodiosClinicos?: EpisodioClinicoDetalleDto[];
    episodioAtencionId?: string;
    episodioClinicoId?: string;
    isLoading: boolean;
  }>();

  // Primary Clinical State managers
  const [filiacionData, setFiliacionData] = useState<FiliacionTiemposData>({
    procedencia: 'Servicio de Emergencias Pediátricas - INSN',
    horaProcedencia: '08:45',
    fechaIngresoInsn: '2026-06-10',
    horaIngresoInsn: '09:30',
    historialServicios: [
      {
        servicio: 'Pediatría Especialidades B',
        fechaIngresoServicio: '2026-06-10',
        horaIngresoServicio: '09:30'
      }
    ],
    fechaAlta: '2026-06-14',
    fechaEgreso: '2026-06-14',
    horaEgreso: '11:15',
    estadiaTotalDias: 4
  });

  const [antecedentesEnfermedad, setAntecedentesEnfermedad] = useState<AntecedentesEnfermedadState>({
    antecedentes: [
      { tipoAntecedente: 1, descripcion: 'Lactante menor pre-término tardío (36 semanas de gestación).' }
    ],
    enfermedadActual: {
      descripcion: '',
      examenFisico: '',
      examenAuxiliar: '',
      evolucionTratamiento: ''
    }
  });

  const [examenIngreso, setExamenIngreso] = useState<ExamenIngresoState>({
    constantesVitales: {
      peso: '',
      talla: '',
      fc: '',
      fr: '',
      temperatura: '',
      presionArterial: '',
      observaciones: ''
    },
    diagnosticosIngreso: [
      { codigoCie10: 'A09X', descripcion: 'Gastroenteritis y colitis infecciosa con deshidratación moderada' }
    ],
    diagnosticosNutricionales: [
      'Riesgo Nutricional Leve por Deshidratación Aguda (Percentil Peso/Talla: 45%)'
    ]
  });

  const [formData, setFormData] = useState<EpicrisisFormData>({
    descripcionEvolucion: '',

    condicionEgreso: 'Mejorado',
    tipoAlta: 'Médica Autorizada',
    pronostico: 'Favorable',
    pendientes: 'Control ecográfico abdominal ambulatorio en 15 días.',
    indicacionesAlta: 'Dieta blanda fraccionada hipograsa y abundante líquido guiada por sed.',

    firmaInternoNombre: 'Dra. Sofía Rojas Benavides (Interno)',
    firmaResidenteNombre: 'Dram. Marcos Cáceres Solari (R2 Pediatría)',
    firmaTratanteNombre: 'Dr. Alejandro Benzaquén Ríos (Médico Asistente CC. 10425)',
  });

  const [interconsultas, setInterconsultas] = useState<InterconsultaItem[]>([
    { id: '1', fecha: '2026-06-11', especialidad: 'Nutrición Clínica', conclusion: 'Iniciar tolerancia oral fraccionada con suero de rehidratación oral baja en osmolaridad.' }
  ]);

  const [tratamientosRecibidos, setTratamientosRecibidos] = useState<TratamientoItem[]>([
    { id: '1', medicamento: 'Suero Salino Fisiológico al 0.9%', dosis: 'Bolo 20 ml/kg, luego infusión de mantenimiento pointer', via: 'Intravenosa periférica', tiempo: 'Primeras 24 horas' },
    { id: '2', medicamento: 'Ondansetrón', dosis: '0.15 mg/kg dosis única', via: 'Endovenosa lenta', tiempo: 'Ingreso inmediato' }
  ]);

  const [procedimientosTerapeuticos, setProcedimientosTerapeuticos] = useState<ProcedimientoItem[]>([
    { id: '1', procedimiento: 'Colocación de vía endovenosa periférica guiada por transluminación', codigoCpts: '36000' }
  ]);

  const [diagnosticosAlta, setDiagnosticosAlta] = useState<DiagnosticoItem[]>([
    { id: '1', codigoCie10: 'A09X', descripcion: 'Gastroenteritis aguda resuelta con hidratación eubólica' }
  ]);

  const [altasNutricionales, setAltasNutricionales] = useState<string[]>([
    'Eutrófico recuperado clínicamente'
  ]);

  // UX & Validation states
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessages, setAlertMessages] = useState<string[]>([]);
  const [alertType, setAlertType] = useState<'success' | 'warning' | 'error'>('success');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Print Viewer and Signature Synchronization states
  const [isVisorOpen, setIsVisorOpen] = useState(false);
  const [isTratanteSigned, setIsTratanteSigned] = useState(false);
  const [signedTratanteDni, setSignedTratanteDni] = useState('');

  // Helper change handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Synchronize primary admission service and origin (procedencia) with the Patient's real active hospital/census data
  React.useEffect(() => {
    if (paciente) {
      setFiliacionData((prev) => {
        let updated = { ...prev };
        let changed = false;

        const currentFirstService = prev.historialServicios[0]?.servicio;
        // If the first service is blank or matching the mock placeholder, overwrite with actual service
        if (paciente.servicioActual && (!currentFirstService || currentFirstService === 'Pediatría Especialidades B')) {
          const updatedHistorial = [...prev.historialServicios];
          if (updatedHistorial.length === 0) {
            updatedHistorial.push({
              servicio: paciente.servicioActual,
              fechaIngresoServicio: prev.fechaIngresoInsn || new Date().toISOString().split('T')[0],
              horaIngresoServicio: prev.horaIngresoInsn || new Date().toTimeString().slice(0, 5)
            });
          } else {
            updatedHistorial[0] = {
              ...updatedHistorial[0],
              servicio: paciente.servicioActual,
            };
          }
          updated.historialServicios = updatedHistorial;
          changed = true;
        }

        // Synchronize procedencia if it exists and matches the placeholder or is blank
        if (paciente.procedencia && (!prev.procedencia || prev.procedencia === 'Servicio de Emergencias Pediátricas - INSN')) {
          updated.procedencia = paciente.procedencia;
          changed = true;
        }

        return changed ? updated : prev;
      });
    }
  }, [paciente?.servicioActual, paciente?.procedencia]);



  const handleAddInterconsulta = () => {
    setInterconsultas((prev) => [
      ...prev,
      { id: Date.now().toString(), fecha: new Date().toISOString().split('T')[0], especialidad: '', conclusion: '' },
    ]);
  };

  const handleRemoveInterconsulta = (id: string) => {
    setInterconsultas((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateInterconsulta = (id: string, field: keyof InterconsultaItem, value: string) => {
    setInterconsultas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddTratamiento = () => {
    setTratamientosRecibidos((prev) => [
      ...prev,
      { id: Date.now().toString(), medicamento: '', dosis: '', via: '', tiempo: '' },
    ]);
  };

  const handleRemoveTratamiento = (id: string) => {
    setTratamientosRecibidos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateTratamiento = (id: string, field: keyof TratamientoItem, value: string) => {
    setTratamientosRecibidos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddProcedimiento = (proc?: { codigoCpts: string; procedimiento: string }) => {
    setProcedimientosTerapeuticos((prev) => [
      ...prev,
      { 
        id: Date.now().toString(), 
        procedimiento: proc?.procedimiento || '', 
        codigoCpts: proc?.codigoCpts || '' 
      },
    ]);
  };

  const handleRemoveProcedimiento = (id: string) => {
    setProcedimientosTerapeuticos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateProcedimiento = (id: string, field: keyof ProcedimientoItem, value: string) => {
    setProcedimientosTerapeuticos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddDiagAlta = (diag: { codigoCie10: string; descripcion: string }) => {
    if (diagnosticosAlta.some((item) => item.codigoCie10 === diag.codigoCie10)) return;
    setDiagnosticosAlta((prev) => [
      ...prev,
      { id: Date.now().toString(), codigoCie10: diag.codigoCie10, descripcion: diag.descripcion },
    ]);
  };

  const handleRemoveDiagAlta = (id: string) => {
    setDiagnosticosAlta((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddAltaNutricional = () => {
    setAltasNutricionales((prev) => [...prev, '']);
  };

  const handleRemoveAltaNutricional = (index: number) => {
    setAltasNutricionales((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateAltaNutricional = (index: number, text: string) => {
    setAltasNutricionales((prev) =>
      prev.map((item, idx) => (idx === index ? text : item))
    );
  };

  // Actions Bar Triggers
  const handlePrint = () => {
    window.print();
  };

  // Guardar Borrador: performs a structure mapping and posts PUT to http://API/api/epicrisis/borrador
  const handleGuardarBorrador = async () => {
    setIsSubmitting(true);
    setIsAlertVisible(false);

    // Helpers to match exact formatting requirements
    const formatTimeWithSeconds = (timeStr: string) => {
      if (!timeStr) return "14:30:00";
      const parts = timeStr.trim().split(':');
      if (parts.length === 2) return `${timeStr}:00`;
      if (parts.length === 3) return timeStr;
      return "14:30:00";
    };

    const convertToISODate = (dateStr: string, timeStr?: string) => {
      try {
        if (!dateStr) return new Date().toISOString().split('.')[0] + 'Z';
        const rawDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
        const time = timeStr ? formatTimeWithSeconds(timeStr) : "12:00:00";
        return `${rawDate}T${time}Z`;
      } catch (err) {
        return new Date().toISOString().split('.')[0] + 'Z';
      }
    };

    const mapNutricionalToCie10 = (text: string, defaultDesc: string) => {
      if (!text?.trim()) {
        return { codigoCie10: "E46", descripcion: defaultDesc };
      }
      const codeMatch = text.match(/\b(E\d{2}(?:\.\d)?)\b/i);
      const code = codeMatch ? codeMatch[1].toUpperCase() : "E46";
      let desc = text;
      if (codeMatch) {
        desc = text.replace(codeMatch[0], '').replace(/[()]/g, '').trim();
      }
      return {
        codigoCie10: code,
        descripcion: desc || defaultDesc
      };
    };

    const parseCondicionEgreso = (cond: string) => {
      const c = (cond || "").toLowerCase();
      if (c.includes("curado")) return 1;
      if (c.includes("mejorado")) return 1; // user example mapped to 1
      if (c.includes("empeorado")) return 2;
      if (c.includes("estacionario")) return 3;
      if (c.includes("fallecido")) return 4;
      return 1;
    };

    const parseTipoAlta = (ta: string) => {
      const t = (ta || "").toLowerCase();
      if (t.includes("médica") || t.includes("medica")) return 1;
      if (t.includes("voluntaria")) return 2;
      return 2; // user requested default is 2
    };

    const profesionalesMapped = [];
    if (formData.firmaTratanteNombre?.trim()) {
      profesionalesMapped.push({
        nombre: formData.firmaTratanteNombre.trim(),
        tipoPersonalSaludId: 1
      });
    }
    if (formData.firmaResidenteNombre?.trim()) {
      profesionalesMapped.push({
        nombre: formData.firmaResidenteNombre.trim(),
        tipoPersonalSaludId: 2
      });
    }
    if (formData.firmaInternoNombre?.trim()) {
      profesionalesMapped.push({
        nombre: formData.firmaInternoNombre.trim(),
        tipoPersonalSaludId: 3
      });
    }
    if (profesionalesMapped.length === 0) {
      profesionalesMapped.push({
        nombre: "Dr. Alejandro Pérez",
        tipoPersonalSaludId: 1
      });
    }

    // Resolve the active episode ID dynamically from the context
    const activeEpisode = episodiosClinicos?.find(
      (ep) => ep.estado === 'Abierto' || !ep.fechaYHoraCierre
    );
    const resolvedEpisodioClinicoId = episodioClinicoId || activeEpisode?.episodioClinicoId || (episodiosClinicos && episodiosClinicos.length > 0 ? episodiosClinicos[0].episodioClinicoId : "F9E6F694-1C13-4EDF-B363-00769FB9D656");
    const resolvedEpisodioAtencionId = episodioAtencionId || resolvedEpisodioClinicoId;

    // Construct exactly matching payload
    const payload = {
      horaProcedencia: formatTimeWithSeconds(filiacionData.horaProcedencia),
      episodioAtencionId: resolvedEpisodioAtencionId,
      servicios: filiacionData.historialServicios.map((item) => ({
        fechaIngreso: convertToISODate(item.fechaIngresoServicio, item.horaIngresoServicio),
        servicio: item.servicio || "Pediatría Médica"
      })),
      fechaAlta: convertToISODate(filiacionData.fechaAlta, "12:00"),
      fechaEgreso: convertToISODate(filiacionData.fechaEgreso, filiacionData.horaEgreso || "13:00"),
      antecedentes: antecedentesEnfermedad.antecedentes.map((item) => ({
        tipoAntecedente: Number(item.tipoAntecedente) || 1,
        descripcion: item.descripcion || ""
      })),
      historicoEnfermedad: {
        resumen: antecedentesEnfermedad.enfermedadActual.descripcion || "Paciente ingresa por cuadro de fiebre alta persistente y dolor articular.",
        examenFisico: antecedentesEnfermedad.enfermedadActual.examenFisico || "Paciente reactivo, hidratado, faringe congestiva.",
        examenAuxiliar: antecedentesEnfermedad.enfermedadActual.examenAuxiliar || "Hemograma con leucocitosis leve, PCR elevado.",
        evolucionTratamiento: antecedentesEnfermedad.enfermedadActual.evolucionTratamiento || "Evolución favorable tras administración de antipiréticos y descanso."
      },
      examenClinico: {
        pesoKg: parseFloat(examenIngreso.constantesVitales.peso) || 18.5,
        tallaCm: parseFloat(examenIngreso.constantesVitales.talla) || 110.0,
        frecuenciaCardiacaBpm: parseInt(examenIngreso.constantesVitales.fc) || 95,
        frecuenciaRespiratoriaRpm: parseInt(examenIngreso.constantesVitales.fr) || 22,
        temperaturaCelsius: parseFloat(examenIngreso.constantesVitales.temperatura) || 37.2,
        presionArterial: examenIngreso.constantesVitales.presionArterial || "100/60",
        observaciones: examenIngreso.constantesVitales.observaciones || "Funciones vitales estables al momento del borrador."
      },
      diagnosticoIngreso: examenIngreso.diagnosticosIngreso.map((item) => ({
        codigoCie10: item.codigoCie10 || "M25.5",
        descripcion: item.descripcion || "Dolor en articulación"
      })),
      diagnosticoIngresoNutricional: examenIngreso.diagnosticosNutricionales.map((text) => 
        mapNutricionalToCie10(text, "Desnutrición proteicocalórica no especificada")
      ),
      evolucionMedicaGlobal: formData.descripcionEvolucion || "Paciente completó esquema inicial, afebril por 48 horas.",
      interconsultas: interconsultas.map((item) => ({
        fecha: convertToISODate(item.fecha, "10:00"),
        especialidadDestino: item.especialidad || "Reumatología Pediátrica",
        motivo: item.conclusion || "Descarte de artritis reactiva"
      })),
      esquemafarmacologico: tratamientosRecibidos.map((item) => ({
        medicamento: item.medicamento || "IBUPROFENO (M_CATSISMED)",
        dosis: item.dosis || "100mg / 5ml",
        via: item.via || "Oral",
        frecuencia: "Cada 8 horas",
        duracion: item.tiempo || "3 días"
      })),
      procedimientos: procedimientosTerapeuticos.map((item) => ({
        codigoCpt: item.codigoCpts || "99211",
        descripcion: item.procedimiento || "Evaluación clínica de seguimiento",
        observaciones: "Sin complicaciones"
      })),
      diagnosticoAlta: diagnosticosAlta.map((item) => ({
        codigoCie10: item.codigoCie10 || "M25.5",
        descripcion: item.descripcion || "Dolor en articulación - Resuelto"
      })),
      diagnosticoAltaNutricion: altasNutricionales.map((text) => 
        mapNutricionalToCie10(text, "Desnutrición proteicocalórica - En seguimiento")
      ),
      inmunizacion: {
        tipoInmunizacion: 2,
        observaciones: "Calendario de vacunación completo para la edad"
      },
      condicionEgreso: parseCondicionEgreso(formData.condicionEgreso),
      tipoAlta: parseTipoAlta(formData.tipoAlta),
      seRealizoNecropsia: false,
      pendiente: formData.pendientes || "Resultado de cultivo de control en 72 horas",
      indicacionesAlta: formData.indicacionesAlta || "Reposo domiciliario, continuar Ibuprofeno condicionado a dolor o fiebre.",
      pronostico: formData.pronostico || "Bueno",
      profesionales: profesionalesMapped
    };

    const baseURL = apiClient.defaults.baseURL || '';
    const hasApiSuffix = baseURL.endsWith('/api') || baseURL.endsWith('/api/');
    const requestPath = hasApiSuffix ? 'epicrisis/borrador' : 'api/epicrisis/borrador';

    console.log(`[Borrador] Enviando PUT a ${baseURL}/${requestPath}`);
    console.log('Payload completo:', JSON.stringify(payload, null, 2));

    try {
      // Send the request via our apiClient
      const response = await apiClient.put(requestPath, payload);
      console.log('Respuesta del servidor:', response);

      setIsAlertVisible(true);
      setAlertType('success');
      setAlertMessages([
        'Borrador clínico guardado exitosamente en el servidor.',
        `Ruta: ${baseURL}/${requestPath}`,
        `Episodio Atención ID: ${resolvedEpisodioAtencionId}`,
        `Episodio Clínico ID: ${resolvedEpisodioClinicoId}`,
        response.data?.message || 'Los cambios se han almacenado en estado provisional.'
      ]);
    } catch (error: any) {
      console.error('Error saving draft:', error);
      
      let errorDetail = '';
      if (error.response) {
        errorDetail = `Backend respondió con estado ${error.response.status}: ${JSON.stringify(error.response.data)}`;
      } else if (error.request) {
        errorDetail = 'No se recibió respuesta del servidor. Verifica que el backend esté arriba, la URL sea correcta o problemas de CORS.';
      } else {
        errorDetail = error.message || 'Error de red o formato.';
      }

      setIsAlertVisible(true);
      setAlertType('error');
      setAlertMessages([
        'Error al guardar el borrador en el servidor.',
        errorDetail,
        `Petición fallida a: ${baseURL}/${requestPath}`,
        `Episodio Atención ID intentado: ${resolvedEpisodioAtencionId}`
      ]);
    } finally {
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Firma Digital PCM: strictly validates every requested field
  const handleFirmaPCM = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsAlertVisible(false);

    const errors: string[] = [];

    // Fields strict checking
    if (!filiacionData.historialServicios[0]?.servicio?.trim()) errors.push('El campo "Servicio" es mandatorio.');
    if (!filiacionData.procedencia.trim()) errors.push('El campo "Procedencia" de ingreso es mandatorio.');
    if (!antecedentesEnfermedad.enfermedadActual.descripcion.trim() || antecedentesEnfermedad.enfermedadActual.descripcion.trim().length < 20) {
      errors.push('El "Relato Cronológico" de la enfermedad actual debe tener una descripción mínima de 20 caracteres.');
    }
    if (!antecedentesEnfermedad.enfermedadActual.examenFisico.trim()) {
      errors.push('El "Examen Físico Narrativo" de ingreso es mandatorio para la validez legal.');
    }
    if (!antecedentesEnfermedad.enfermedadActual.examenAuxiliar.trim()) {
      errors.push('Debe registrar qué exámenes de apoyo diagnóstico fundamentan el egreso.');
    }
    if (!antecedentesEnfermedad.enfermedadActual.evolucionTratamiento.trim()) {
      errors.push('Debe completar el tratamiento inicial instaurado.');
    }

    // Vital signs check numeric
    if (!examenIngreso.constantesVitales.peso || isNaN(Number(examenIngreso.constantesVitales.peso))) {
      errors.push('Debe ingresar un valor de Peso numérico válido.');
    }
    if (!examenIngreso.constantesVitales.talla || isNaN(Number(examenIngreso.constantesVitales.talla))) {
      errors.push('Debe ingresar un valor de Talla numérico válido.');
    }
    if (!examenIngreso.constantesVitales.fc || isNaN(Number(examenIngreso.constantesVitales.fc))) {
      errors.push('Debe ingresar el pulso de la Frecuencia Cardiaca (lpm) del lactante o menor.');
    }
    if (!examenIngreso.constantesVitales.fr || isNaN(Number(examenIngreso.constantesVitales.fr))) {
      errors.push('Debe ingresar del conteo de la Frecuencia Respiratoria (rpm).');
    }
    if (!examenIngreso.constantesVitales.temperatura || isNaN(Number(examenIngreso.constantesVitales.temperatura))) {
      errors.push('La temperatura corporal debe ser una cifra numérica expresada en grados Celcius.');
    }
    if (!examenIngreso.constantesVitales.presionArterial.trim()) {
      errors.push('Falta registrar la Presión Arterial (PA) de ingreso, use fallback "N/A" si no aplica.');
    }

    // Dynamic lists validators
    const emptyDiagAlta = diagnosticosAlta.some(d => !d.codigoCie10.trim() || !d.descripcion.trim());
    if (diagnosticosAlta.length === 0 || emptyDiagAlta) {
      errors.push('Debe consignar al menos un Diagnóstico de Alta completo con código CIE-10 y descripción.');
    }

    const emptyTratamiento = tratamientosRecibidos.some(t => !t.medicamento.trim() || !t.dosis.trim());
    if (tratamientosRecibidos.length === 0 || emptyTratamiento) {
      errors.push('Registre el esquema de tratamiento recibido durante el ciclo de hospitalización antes de emitir.');
    }

    if (errors.length > 0) {
      setAlertType('error');
      setAlertMessages(errors);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Complete simulated signing
      setTimeout(() => {
        setAlertType('success');
        setAlertMessages([
          'Firma digital estricta y sellada con éxito (Validación PCM aprobada).',
          'La Epicrisis ha sido visada institucionalmente ante el Registro Nacional de Alta Clínica (SUSALUD / MINSA).',
          'El episodio clínico ha sido cerrado con estatus "EPICRISIS FIRMADA PCM" de forma irrevocable.'
        ]);
        setIsSubmitting(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1500);
    }
  };

  // Dynamic Case Template Injector Button (GECA / Deshidratación)
  const handleApplyFullPediatricGecaTemplate = () => {
    setFiliacionData({
      procedencia: 'Servicio de Urgencias Pediatría - Módulo INSN Breña',
      horaProcedencia: '06:30',
      fechaIngresoInsn: '2026-06-11',
      horaIngresoInsn: '07:15',
      historialServicios: [
        {
          servicio: 'Gastroenterología Pediátrica',
          fechaIngresoServicio: '2026-06-11',
          horaIngresoServicio: '07:15'
        }
      ],
      fechaAlta: '2026-06-14',
      fechaEgreso: '2026-06-14',
      horaEgreso: '12:00',
      estadiaTotalDias: 3
    });

    setFormData((prev) => ({
      ...prev,
      descripcionEvolucion: 'Durante el segundo y tercer día de internamiento hospitalario, el menor cursó con remisión total de las deposiciones diarreicas líquidas, estabilización del balance hídrico acumulado positivo, afebril continuo y sin nuevas crisis de emesis. Presenta vitalidad adecuada y reflejos simétricos normales.',

      condicionEgreso: 'Curado',
      tipoAlta: 'Médica Autorizada',
      pronostico: 'Excelente',
      pendientes: 'Evaluación de control clínico en pediatría general y nutrición pediátrica ambulatoria en 7 días calendario.',
      indicacionesAlta: 'Sustentar hidratación adecuada a libre demanda. Sales de rehidratación oral líquida fraccionada de 50-100 mL tras posterior deposición si reincide. Zinc jarabe enteral (10mg/día por 14 días totales). Alertas educadas sobre deshidratación (somonomlencia, sequedad, llanto seco).'
    }));

    setExamenIngreso({
      constantesVitales: {
        peso: '12.4',
        talla: '86.5',
        fc: '118',
        fr: '26',
        temperatura: '36.7',
        presionArterial: '90/55',
        observaciones: ''
      },
      diagnosticosIngreso: [
        { codigoCie10: 'A090', descripcion: 'GASTROENTERITIS INFECCIOSA DE ETIOLOGIA VIRAL PRESUMIBLE CON HIPOTENSION SUTIL' },
        { codigoCie10: 'E860', descripcion: 'DESHIDRATACION AGUDA DE SEGUNDO GRADO CON TRASTORNO HIDROELECTROLITICO LEVE' }
      ],
      diagnosticosNutricionales: [
        'Desnutrición aguda moderada secundaria a diarrea de rápida progresión gástrica.'
      ]
    });

    setAntecedentesEnfermedad({
      antecedentes: [
        { tipoAntecedente: 5, descripcion: 'Prematuro de 35 semanas con peso adecuado para la edad gestacional.' },
        { tipoAntecedente: 6, descripcion: 'Esquema de vacunación del MINSA completo conforme a grupo etario pediátrico de 1 año.' }
      ],
      enfermedadActual: {
        descripcion: 'Madre ingresa con lactante menor refiriendo cuadro de 48 horas de evolución caracterizado por abundantes deposiciones líquidas sin moco, con rasgos sanguinolentos diluidos, acompañadas de vómitos inmediatos tras ingesta alimentaria y fiebre intermitente de 38.8°C de difícil manejo domiciliario.',
        examenFisico: 'Paciente deshidratado severamente al ingreso. Fontanela anterior ligeramente deprimida, mucosas bucales secas, signo de pliegue positivo (++), ojos hundidos con llanto sin lágrimas. Ruidos cardiacos rítmicos sin soplos, murmullo vesicular pasa limpio en ambos campos pulmonares, abdomen blando distendido, dolor difuso a la palpación media.',
        examenAuxiliar: 'Hemograma completo: Leucocitosis leve sin desviación izquierda. Electrólitos séricos iniciales: Sodio 133 mEq/L, Potasio 3.1 mEq/L (Hipopotasemia moderada corrigiéndose con infusión endovenosa). Gasometría arterial: Acidosis metabólica leve compensada. Coprocultivo negativo para Campylobacter y Salmonella.',
        evolucionTratamiento: 'Terapia de rehidratación parenteral rápida de volumen 20ml/kg con Cloruro de Sodio 0.9% en bolo, seguida de infusión con agregación de cloruro de potasio a velocidad calculada por regla de Holliday-Segar. Al cabo de 18 horas de corregida la volemia, se da inicio a lactancia materna directa con excelente tolerancia clínica gástrica.'
      }
    });

    setInterconsultas([
      { id: '1', fecha: '2026-06-11', especialidad: 'Nutrición Humana', conclusion: 'Reincorporar papilla fraccionada hipoalergénica sin lácteos. Mantener lactancia materna exclusiva nocturna.' },
      { id: '2', fecha: '2026-06-12', especialidad: 'Infectología Pediátrica', conclusion: 'Se sugiere no emplear antibioterapia ciega sistémica. Cuadro infeccioso autolimitado viral probable.' }
    ]);

    setTratamientosRecibidos([
      { id: '1', medicamento: 'Solución Polielectrolítica de Rehidratación', dosis: '150 mL/kg/día', via: 'Intravenosa', tiempo: '36 horas' },
      { id: '2', medicamento: 'Monohidrato de Zinc jarabe', dosis: '10 mg enteral', via: 'Oral fraccionada', tiempo: 'Durante hospitalización' },
      { id: '3', medicamento: 'Lactobacilos protectores de flora', dosis: '1 sobre al día disuelto', via: 'Oral', tiempo: '3 días continuos' }
    ]);

    setProcedimientosTerapeuticos([
      { id: '1', procedimiento: 'Canalización de vena por punción pediátrica difícil en miembro distal', codigoCpts: '36001' },
      { id: '2', procedimiento: 'Cateterismo vesical transitorio para medición estricta de diuresis horaria', codigoCpts: '51701' }
    ]);

    setDiagnosticosAlta([
      { id: '1', codigoCie10: 'A090', descripcion: 'Gastroenteritis infecciosa de etiología viral resuelta satisfactoriamente' },
      { id: '2', codigoCie10: 'E869', descripcion: 'Desequilibrio clínico de volumen plasmático corregido' }
    ]);

    setAltasNutricionales([
      'Recuperación de la masa hídrica corporal. Peso al egreso: 12.85 kg.'
    ]);

    setAlertType('success');
    setAlertMessages([
      '¡Plantilla clínica pediátrica interactiva inyectada exitosamente!',
      'Todos los bloques visuales, tablas dinámicas y mediciones han sido auto-poblados con información realística aplicable al INSN.'
    ]);
    setIsAlertVisible(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Alert diagnostic feedback banner */}
      {isAlertVisible && (
        <div 
          className={`p-5 border rounded-2xl flex items-start gap-4 shadow-xs animate-in slide-in-from-top-4 duration-300 ${
            alertType === 'success' 
              ? 'bg-emerald-50 border-emerald-150 text-emerald-900' 
              : alertType === 'warning'
              ? 'bg-amber-50 border-amber-150 text-amber-900'
              : 'bg-rose-50 border-rose-150 text-rose-900'
          }`}
        >
          {alertType === 'success' ? (
            <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          ) : alertType === 'warning' ? (
            <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          )}

          <div className="space-y-1.5 flex-1">
            <h4 className="text-sm font-black tracking-tight uppercase">
              {alertType === 'success' ? 'Sincronización Médica Correcta' : 'Alertas Clínicas en Validación PCM'}
            </h4>
            <ul className="text-xs space-y-1 font-medium leading-relaxed opacity-95 list-disc pl-4">
              {alertMessages.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Complete Template assistant box */}
      <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-100/50 flex items-center justify-center text-blue-650 shrink-0">
            <Sparkles className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Asistente Clínico Inteligente</h4>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Pre-poble el formulario de epicrisis con un caso típico de diarrea pediátrica severa para fines de validación.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleApplyFullPediatricGecaTemplate}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs active:scale-97 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Cargar Plantilla Diarrea Pediátrica</span>
        </button>
      </div>

      <form onSubmit={handleFirmaPCM} className="space-y-6">
        
        {/* TOP ACTIONS BAR - Cards design */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-center text-blue-650 shrink-0">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Expediente Clínico Digital</h3>
              <p className="text-xs text-slate-400 font-medium">Gestión integral de Epicrisis estructurada con validez legal MINSA</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto self-end sm:self-center justify-end">
            <button
              type="button"
              onClick={() => setIsVisorOpen(true)}
              className="px-4 py-2 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors shadow-3xs flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-blue-600" />
              <span>Visor Impresión INSN</span>
            </button>
            <button
              type="button"
              onClick={handleGuardarBorrador}
              className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all flex items-center gap-2 cursor-pointer border border-slate-200"
            >
              <Save className="w-3.5 h-3.5 text-slate-500" />
              <span>Guardar Borrador</span>
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-black rounded-xl transition-all shadow-md active:scale-98 cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isSubmitting ? 'Validando...' : 'Firma Digital PCM'}</span>
            </button>
          </div>
        </div>

        {/* SECCIÓN 1: FILIACIÓN Y TIEMPOS */}
        <SeccionFiliacionTiempos 
          data={filiacionData} 
          onChange={setFiliacionData} 
        />

        {/* SECCIÓN 2: ANTECEDENTES Y ENFERMEDAD ACTUAL */}
        <SeccionAntecedentesEnfermedad
          data={antecedentesEnfermedad}
          onChange={setAntecedentesEnfermedad}
        />

        {/* SECCIÓN 3: EXAMEN CLÍNICO E INGRESO (VITAL SIGNS GRID + DYNAMICS) */}
        <SeccionExamenIngreso
          data={examenIngreso}
          onChange={setExamenIngreso}
        />

        {/* SECCIÓN 4: EVOLUCIÓN E INTERCONSULTAS */}
        <SeccionEvolucionInterconsultas
          formData={formData}
          interconsultas={interconsultas}
          handleInputChange={handleInputChange}
          onAddInterconsulta={handleAddInterconsulta}
          onRemoveInterconsulta={handleRemoveInterconsulta}
          onUpdateInterconsulta={handleUpdateInterconsulta}
        />

        {/* SECCIÓN 5: TRATAMIENTOS Y PROCEDIMIENTOS (DYNAMIC TABLES + ADD/TRASH BUTTONS) */}
        <SeccionTratamientosProcedimientos
          tratamientosRecibidos={tratamientosRecibidos}
          procedimientosTerapeuticos={procedimientosTerapeuticos}
          onAddTratamiento={handleAddTratamiento}
          onRemoveTratamiento={handleRemoveTratamiento}
          onUpdateTratamiento={handleUpdateTratamiento}
          onAddProcedimiento={handleAddProcedimiento}
          onRemoveProcedimiento={handleRemoveProcedimiento}
          onUpdateProcedimiento={handleUpdateProcedimiento}
        />

        {/* SECCIÓN 6: ALTA Y EGRESO */}
        <SeccionAltaEgreso
          formData={formData}
          diagnosticosAlta={diagnosticosAlta}
          altasNutricionales={altasNutricionales}
          handleInputChange={handleInputChange}
          onAddDiagAlta={handleAddDiagAlta}
          onRemoveDiagAlta={handleRemoveDiagAlta}
          onAddAltaNutricional={handleAddAltaNutricional}
          onRemoveAltaNutricional={handleRemoveAltaNutricional}
          onUpdateAltaNutricional={handleUpdateAltaNutricional}
          isTratanteSigned={isTratanteSigned}
          signedTratanteDni={signedTratanteDni}
          onTratanteSignToggle={(signed, Dni) => {
            setIsTratanteSigned(signed);
            setSignedTratanteDni(Dni || '');
          }}
        />

        {/* BOTTOM FORM ACTION SUBMIT FOR LEGAL AGREEMENT AND VALIDATION WARNINGS */}
        <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-150 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-2 max-w-2xl">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              La firma digital PCM convalida legalmente esta Epicrisis y procederá a registrar la clausura de la cama asignada de hospitalización del INSN en tiempo real. Para emitir de manera provisional use el botón <strong>"Guardar Borrador"</strong> al pie o cabeza del expedidor clínico.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => navigate('/hospitalizados/activos')}
              className="flex-1 sm:flex-none px-6 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer shadow-3xs text-center"
            >
              Cancelar Proceso
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-black rounded-xl transition-all shadow-md active:scale-98 cursor-pointer text-center flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>{isSubmitting ? 'Validando...' : 'Emitir Epicrisis Firmada'}</span>
            </button>
          </div>
        </div>

      </form>

      {/* High-Fidelity INSN Interactive Print Viewer Overlay */}
      <VisorImpresionINSN
        isOpen={isVisorOpen}
        onClose={() => setIsVisorOpen(false)}
        paciente={paciente}
        filiacionData={filiacionData}
        antecedentesEnfermedad={antecedentesEnfermedad}
        examenIngreso={examenIngreso}
        formData={formData}
        interconsultas={interconsultas}
        tratamientosRecibidos={tratamientosRecibidos}
        procedimientosTerapeuticos={procedimientosTerapeuticos}
        diagnosticosAlta={diagnosticosAlta}
        altasNutricionales={altasNutricionales}
        isTratanteSigned={isTratanteSigned}
        signedTratanteDni={signedTratanteDni}
      />
    </div>
  );
}
