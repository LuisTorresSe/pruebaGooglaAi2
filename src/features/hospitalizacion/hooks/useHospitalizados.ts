import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCensoHospitalizados, getHistoriaClinica } from '../services/hospitalizacionService';
import { HospitalizadosQueryParams, HistoriaClinicaDetalleDto, CensoHospitalarioDto } from '../types';

export function useCensoHospitalario(params: HospitalizadosQueryParams) {
  return useQuery({
    queryKey: ['hospitalizados', 'censo', params],
    queryFn: () => getCensoHospitalizados(params),
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useHistoriaClinica(numeroHistoria: string | undefined) {
  const queryClient = useQueryClient();

  return useQuery<HistoriaClinicaDetalleDto, Error>({
    queryKey: ['historias-clinicas', numeroHistoria],
    queryFn: async () => {
      if (!numeroHistoria) {
        return Promise.reject(new Error('Número de historia clínica no provisto'));
      }
      const data = await getHistoriaClinica(numeroHistoria);

      // Search React Query cache for censo hospitalario queries to merge Guid identifiers
      const queriesData = queryClient.getQueriesData<CensoHospitalarioDto[]>({
        queryKey: ['hospitalizados', 'censo'],
      });

      let censusPatient: CensoHospitalarioDto | undefined;
      for (const [_, cacheData] of queriesData) {
        if (Array.isArray(cacheData)) {
          censusPatient = cacheData.find((p) => p.historiaClinica === numeroHistoria);
          if (censusPatient) break;
        }
      }

      return {
        ...data,
        paciente: data.paciente ? {
          ...data.paciente,
          servicioActual: data.paciente.servicioActual || censusPatient?.servicioActual,
          procedencia: data.paciente.procedencia || censusPatient?.procedencia,
        } : data.paciente,
        episodioAtencionId: data.episodioAtencionId || censusPatient?.episodioAtencionId,
        episodioClinicoId: data.episodioClinicoId || censusPatient?.episodioClinicoId,
      };
    },
    enabled: !!numeroHistoria,
    retry: false,
    refetchOnWindowFocus: false,
    initialData: () => {
      if (!numeroHistoria) return undefined;

      // Search React Query cache for censo hospitalario queries
      const queriesData = queryClient.getQueriesData<CensoHospitalarioDto[]>({
        queryKey: ['hospitalizados', 'censo'],
      });

      for (const [_, data] of queriesData) {
        if (Array.isArray(data)) {
          const patient = data.find((p) => p.historiaClinica === numeroHistoria);
          if (patient) {
            // Found matching patient in censo hospitalario cache!
            // Map partial data to complete HistoriaClinicaDetalleDto structure so UI loads instantly
            const initialDetails: HistoriaClinicaDetalleDto = {
              paciente: {
                pacienteId: patient.pacienteId,
                numeroDocumento: '', // Standard empty fallback
                historiaClinica: patient.historiaClinica,
                fechaNacimiento: '', // Simple empty fallback
                tipoPaciente: patient.tipoPaciente,
                sexo: '', // Simple empty fallback
                nombreCompleto: patient.nombreCompleto,
                numeroSis: null,
                edadAnios: patient.edadAnios,
                edadMeses: patient.edadMeses,
                edadDias: patient.edadDias,
                edadTexto: patient.edadTexto,
                servicioActual: patient.servicioActual,
                procedencia: patient.procedencia,
              },
              episodiosClinicos: [],
              episodioAtencionId: patient.episodioAtencionId,
              episodioClinicoId: patient.episodioClinicoId,
            };
            return initialDetails;
          }
        }
      }

      return undefined;
    },
    // Ensure initialData is treated as placeholder/stale so it triggers background refetch
    initialDataUpdatedAt: () => {
      // Return 0 so it's instantly considered stale
      return 0;
    },
  });
}
