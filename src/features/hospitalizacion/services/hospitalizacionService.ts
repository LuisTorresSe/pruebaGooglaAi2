import { apiClient } from '../../../shared/api/client';
import { CensoHospitalarioDto, HospitalizadosQueryParams, HistoriaClinicaDetalleDto } from '../types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: any[];
}

export const getCensoHospitalizados = async (params: HospitalizadosQueryParams): Promise<CensoHospitalarioDto[]> => {
  const cleanedParams: Record<string, string> = {};

  // Rule: Delete any properties that are empty strings, null, or undefined before sending the request.
  if (params.Dni && params.Dni.trim() !== '') {
    cleanedParams.Dni = params.Dni.trim();
  }
  if (params.HistoriaClinica && params.HistoriaClinica.trim() !== '') {
    cleanedParams.HistoriaClinica = params.HistoriaClinica.trim();
  }
  if (params.NombreCompleto && params.NombreCompleto.trim() !== '') {
    cleanedParams.NombreCompleto = params.NombreCompleto.trim();
  }

  const response = await apiClient.get<ApiResponse<CensoHospitalarioDto[]>>('api/v1/atenciones/hospitalizados', {
    params: cleanedParams,
  });

  return response.data.data;
};

export const getHistoriaClinica = async (numeroHistoria: string): Promise<HistoriaClinicaDetalleDto> => {
  const response = await apiClient.get<ApiResponse<HistoriaClinicaDetalleDto>>(`api/v1/historias-clinicas/${numeroHistoria}`);
  return response.data.data;
};

