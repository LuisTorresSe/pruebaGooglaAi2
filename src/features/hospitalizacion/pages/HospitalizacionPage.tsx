import React, { useState } from 'react';
import { HospitalizacionFilters } from '../components/HospitalizacionFilters';
import { HospitalizacionTable } from '../components/HospitalizacionTable';
import { useCensoHospitalario } from '../hooks/useCensoHospitalario';
import { HospitalizacionQueryParams } from '../types';
import { HeartPulse, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';

export const HospitalizacionPage = () => {
  const [queryParams, setQueryParams] = useState<HospitalizacionQueryParams>({});

  const { data, isLoading, isError, error, refetch, isFetching } = useCensoHospitalario(queryParams);

  const handleSearch = (newParams: HospitalizacionQueryParams) => {
    setQueryParams(newParams);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-8xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300 gap-6">
      {/* Top Header Section inside content panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HeartPulse className="w-6 h-6 text-hospital-blue" />
            <span>Censo de Hospitalización</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">
            Consulta en tiempo real del Instituto Nacional de Salud del Niño (INSN) Sede Breña
          </p>
        </div>

        {/* Censo Count Badge */}
        {data && !isLoading && !isError && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-50 border border-slate-200 text-slate-600 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-hospital-blue" />
            <span>Total Pacientes: <span className="font-extrabold font-mono text-slate-800 text-sm">{data.length}</span></span>
          </div>
        )}
      </div>

      {/* Query Filters */}
      <HospitalizacionFilters onSearch={handleSearch} initialParams={queryParams} />

      {/* Main Orchestration & Layout Switching */}
      {isLoading ? (
        /* Shimmering Skeleton Loader */
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 animate-pulse">
            {/* Table Header Row Skeleton */}
            <div className="grid grid-cols-5 gap-4 pb-4 border-b border-slate-100">
              <div className="h-3 bg-slate-200 rounded-sm col-span-2" />
              <div className="h-3 bg-slate-200 rounded-sm" />
              <div className="h-3 bg-slate-200 rounded-sm" />
              <div className="h-3 bg-slate-200 rounded-sm" />
            </div>
            {/* Table Content Rows Skeletons */}
            {[1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="grid grid-cols-5 gap-4 py-3 items-center">
                <div className="col-span-2 space-y-2">
                  <div className="h-4 bg-slate-150 rounded-md w-3/4" />
                  <div className="h-3 bg-slate-100 rounded-md w-1/2" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-slate-150 rounded-md w-24" />
                  <div className="h-3 bg-slate-100 rounded-md w-16" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-slate-150 rounded-md w-32" />
                  <div className="h-3 bg-slate-100 rounded-md w-20" />
                </div>
                <div className="h-5 bg-slate-150 rounded-lg w-24" />
                <div className="flex justify-end">
                  <div className="h-8 bg-slate-200 rounded-lg w-8" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : isError ? (
        /* Red/Rose Styled Error Alert Banner */
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-2xl border border-rose-100 shadow-xs max-w-2xl mx-auto w-full animate-in fade-in duration-300">
          <div className="h-16 w-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-5">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Fallo en la comunicación con la API</h2>
          <p className="text-sm text-slate-500 max-w-md mt-2">
            Ocurrió un inconveniente al intentar recuperar los datos del censo de hospitalización ({'http://localhost:5144/api/v1/atenciones/hospitalizados'}). Verifique la conectividad del servidor.
          </p>
          <div className="text-xs text-rose-600 bg-rose-50/50 border border-rose-100 px-3 py-2 rounded-xl font-mono font-bold mt-4 max-w-lg overflow-x-auto">
            {error instanceof Error ? error.message : 'Error desconocido de la API central o tiempo de espera agotado.'}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button
              onClick={() => refetch()}
              className="px-5 py-2.5 bg-hospital-blue hover:bg-hospital-blue-dark active:scale-98 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              <span>Cargar de nuevo</span>
            </button>
          </div>
        </div>
      ) : (
        /* Stable Grid/Table View */
        <HospitalizacionTable data={data} isLoading={isLoading} />
      )}
    </div>
  );
};
