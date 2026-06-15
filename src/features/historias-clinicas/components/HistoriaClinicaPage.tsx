import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHistoriaClinica } from '../hooks/useHistoriaClinica';
import { ResumenPaciente } from './ResumenPaciente';
import { TimelineEpisodios } from './TimelineEpisodios';
import { HeartPulse, Search, ArrowLeft, ClipboardList, ShieldAlert, Sparkles } from 'lucide-react';

export const HistoriaClinicaPage = () => {
  const { numeroHistoria } = useParams<{ numeroHistoria: string }>();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState(numeroHistoria || '');

  // Keep search input in sync if URL parameter changes
  useEffect(() => {
    setSearchInput(numeroHistoria || '');
  }, [numeroHistoria]);

  const { data, isLoading, isError, error, refetch } = useHistoriaClinica(numeroHistoria);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      navigate(`/historias-clinicas/${trimmed}`);
    } else {
      navigate('/historias-clinicas');
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300 gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HeartPulse className="w-6 h-6 text-hospital-blue" />
            <span>Historias Clínicas</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">
            Búsqueda y consulta de expedientes de hospitalización
          </p>
        </div>

        {/* Floating Quick Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full sm:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Nro. Historia (ej: HC-1001)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2 text-sm font-bold bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-hospital-blue focus:border-transparent placeholder:text-slate-350 shadow-2xs font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-hospital-blue hover:bg-hospital-blue-dark active:scale-98 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            Buscar
          </button>
        </form>
      </div>

      {/* Conditional Rendering logic based on state */}
      {!numeroHistoria ? (
        /* Empty/Pending Search View */
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-2xl border border-slate-100 shadow-xs max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="h-16 w-16 rounded-2xl bg-hospital-blue/10 flex items-center justify-center text-hospital-blue mb-5">
            <ClipboardList className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Buscar Expediente Clínico</h2>
          <p className="text-sm text-slate-500 max-w-md mt-2">
            Ingrese el identificador o número de historia clínica del menor en la barra de búsqueda superior para revisar su información personal y cronograma de hospitalizaciones.
          </p>

        
        </div>
      ) : isLoading ? (
        /* Loading Shimmer View */
        <div className="space-y-6">
          {/* Summary Skeleton */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 animate-pulse space-y-6">
            <div className="flex justify-between items-center pb-6 border-b border-slate-100">
              <div className="space-y-3 flex-1">
                <div className="h-4 bg-slate-200 rounded-md w-1/4" />
                <div className="h-8 bg-slate-200 rounded-md w-1/2" />
              </div>
              <div className="h-10 bg-slate-200 rounded-md w-32 hidden sm:block" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="h-16 bg-slate-100 rounded-xl" />
              <div className="h-16 bg-slate-100 rounded-xl" />
            </div>
          </div>

          {/* Timeline Skeleton */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 animate-pulse space-y-6">
            <div className="h-6 bg-slate-200 rounded-md w-1/3 mb-8" />
            <div className="space-y-6 pl-4 border-l-2 border-slate-100">
              {[1, 2].map((i) => (
                <div key={i} className="space-y-3 relative">
                  <span className="absolute -left-[22px] top-1 h-3 w-3 rounded-full bg-slate-200" />
                  <div className="h-24 bg-slate-50 border border-slate-100 rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : isError ? (
        /* Elegantly styled Error Handling View */
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-2xl border border-rose-100 shadow-xs max-w-2xl mx-auto w-full animate-in fade-in duration-300">
          <div className="h-16 w-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-5">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Expediente No Encontrado</h2>
          <p className="text-sm text-slate-500 max-w-md mt-2">
            No se pudo recuperar la historia clínica <span className="font-bold underline text-slate-700 font-mono">"{numeroHistoria}"</span>. El paciente podría no estar registrado o el servidor reportó un error.
          </p>
          <p className="text-xs text-rose-500 bg-rose-50/50 border border-rose-100 px-3 py-1.5 rounded-lg font-mono font-bold mt-4">
            {error instanceof Error ? error.message : 'Error de respuesta del servidor (HTTP 404/500)'}
          </p>

          <div className="flex items-center gap-3 mt-8">
            <button
              onClick={() => {
                navigate('/historias-clinicas');
                setSearchInput('');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Ver Historias
            </button>
            <button
              onClick={() => refetch()}
              className="px-4 py-2.5 bg-hospital-blue hover:bg-hospital-blue-dark active:scale-98 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
            >
              Reintentar
            </button>
          </div>
        </div>
      ) : data ? (
        /* Successful Detail View Rendering */
        <div className="space-y-6">
          <ResumenPaciente paciente={data.paciente} />
          
          <TimelineEpisodios episodios={data.episodiosClinicos} />
        </div>
      ) : null}
    </div>
  );
};
