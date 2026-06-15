import { useQuery } from '@tanstack/react-query';
import { getCensoHospitalizados } from '../services/hospitalizacionService';
import { HospitalizadosQueryParams } from '../types';

export function useCensoHospitalario(params: HospitalizadosQueryParams) {
  return useQuery({
    queryKey: ['hospitalizados', 'censo', params],
    queryFn: () => getCensoHospitalizados(params),
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
