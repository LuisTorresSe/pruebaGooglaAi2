import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../shared/api/client';
import { HistoriaClinicaDetalleDto } from '../types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: any[];
}

export const getHistoriaClinica = async (numeroHistoria: string): Promise<HistoriaClinicaDetalleDto> => {
  // Uses our pre-configured apiClient where baseURL has "/api" suffix
  // GET /api/v1/historias-clinicas/{numeroHistoria}
  const response = await apiClient.get<ApiResponse<HistoriaClinicaDetalleDto>>(`api/v1/historias-clinicas/${numeroHistoria}`);
  return response.data.data;
};

export function useHistoriaClinica(numeroHistoria: string | undefined) {
  return useQuery({
    queryKey: ['historias-clinicas', numeroHistoria],
    queryFn: () => {
      if (!numeroHistoria) {
        return Promise.reject(new Error('Número de historia clínica no provisto'));
      }
      return getHistoriaClinica(numeroHistoria);
    },
    enabled: !!numeroHistoria,
    retry: false,
  });
}
