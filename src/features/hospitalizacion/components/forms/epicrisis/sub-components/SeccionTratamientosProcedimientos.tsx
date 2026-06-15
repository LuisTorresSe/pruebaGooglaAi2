import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layers, Plus, Trash2, Search, Loader2, Sparkles, ActivitySquare } from 'lucide-react';
import { apiClient } from '../../../../../../shared/api/client';
import { 
  TratamientoItem, 
  ProcedimientoItem, 
  ApiResponseProcedimientos, 
  ProcedimientoCpts, 
  PEDIATRIC_CPTS_CATALOG 
} from '../types';

interface SeccionTratamientosProcedimientosProps {
  tratamientosRecibidos: TratamientoItem[];
  procedimientosTerapeuticos: ProcedimientoItem[];
  onAddTratamiento: () => void;
  onRemoveTratamiento: (id: string) => void;
  onUpdateTratamiento: (id: string, field: keyof TratamientoItem, value: string) => void;
  onAddProcedimiento: (proc?: { codigoCpts: string; procedimiento: string }) => void;
  onRemoveProcedimiento: (id: string) => void;
  onUpdateProcedimiento: (id: string, field: keyof ProcedimientoItem, value: string) => void;
}

export function SeccionTratamientosProcedimientos({
  tratamientosRecibidos,
  procedimientosTerapeuticos,
  onAddTratamiento,
  onRemoveTratamiento,
  onUpdateTratamiento,
  onAddProcedimiento,
  onRemoveProcedimiento,
  onUpdateProcedimiento,
}: SeccionTratamientosProcedimientosProps) {
  const [criterioBusqueda, setCriterioBusqueda] = useState('');
  const [criterioDebounced, setCriterioDebounced] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Debounce logic for the inquiry (350ms wait time)
  useEffect(() => {
    const handler = setTimeout(() => {
      setCriterioDebounced(criterioBusqueda);
    }, 350);
    return () => clearTimeout(handler);
  }, [criterioBusqueda]);

  // Querying procedures using our innovative apiClient matching CIE-10
  const { data: apiResponse, isLoading, isFetching } = useQuery<ApiResponseProcedimientos>({
    queryKey: ['procedimientos', 'buscar', criterioDebounced],
    queryFn: async () => {
      try {
        const baseURL = apiClient.defaults.baseURL || '';
        const hasApiSuffix = baseURL.endsWith('/api') || baseURL.endsWith('/api/');
        const requestPath = hasApiSuffix ? 'procedimientos/buscar-predictivo' : 'api/procedimientos/buscar-predictivo';
        
        const response = await apiClient.get<ApiResponseProcedimientos>(requestPath, {
          params: { criterio: criterioDebounced }
        });
        return response.data;
      } catch (err) {
        console.warn('Usando catálogo fallback local de CPTS por indisponibilidad de backend:', err);
        const term = criterioDebounced.trim().toUpperCase();
        const filtered = PEDIATRIC_CPTS_CATALOG.filter(
          item => item.codigo.includes(term) || item.procedimiento.toUpperCase().includes(term)
        );
        return {
          success: true,
          message: "Fallback local habilitado",
          data: filtered
        };
      }
    },
    enabled: showDropdown && criterioDebounced.trim().length >= 3,
    staleTime: 1000 * 60 * 5,
  });

  const queryResults = apiResponse?.data || [];
  const showResults = showDropdown && criterioDebounced.trim().length >= 3;

  const handleSelectProcedimiento = (item: ProcedimientoCpts) => {
    const code = item.codigoCpm || item.codigo || '';
    const procDesc = item.descripcion || item.procedimiento || '';
    
    onAddProcedimiento({
      codigoCpts: code,
      procedimiento: procDesc
    });
    setCriterioBusqueda('');
    setShowDropdown(false);
  };

  return (
    <div id="seccion-5" className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-8">
      {/* Title Header */}
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">
            Estudios y Tratamientos Terapéuticos Ejecutados
          </h4>
          <span className="text-[10px] text-slate-400 font-medium block">
            Farmacología intra-hospitalaria y listado de intervenciones CPTS del MINSA
          </span>
        </div>
      </div>

      {/* BLOQUE A: Tratamiento Recibido (Lista Dinámica Manual) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Tratamiento Recibido (Medicación en Piso) *
            </span>
            <span className="text-[10px] text-slate-400 block font-medium">
              Antibioterapia activa, infusiones endovenosas y de soporte recibidas durante la hospitalización
            </span>
          </div>
          <button
            type="button"
            onClick={onAddTratamiento}
            className="px-3.5 py-2 text-xs font-extrabold text-blue-600 bg-blue-50/70 hover:bg-blue-100 rounded-xl flex items-center gap-1.5 cursor-pointer border border-blue-100/55 shadow-sm transition-all duration-150"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Agregar Medicamento</span>
          </button>
        </div>

        {tratamientosRecibidos.length === 0 ? (
          <div key="empty-tratamientos" className="text-center py-6 border border-dashed border-slate-200 rounded-xl bg-slate-50">
            <span className="text-xs text-slate-400 italic">No se han ingresado esquemas farmacológicos. Utilice el botón superior para agregar.</span>
          </div>
        ) : (
          <div key="table-tratamientos" className="overflow-x-auto border border-slate-100 rounded-xl shadow-xs">
            <table className="min-w-[800px] w-full divide-y divide-slate-100 text-left">
              <thead className="bg-slate-50/75">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">Medicamento o Principio Activo *</th>
                  <th scope="col" className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">Dosis / Concentración *</th>
                  <th scope="col" className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">Vía *</th>
                  <th scope="col" className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">T. Administración (Frecuencia) *</th>
                  <th scope="col" className="px-3 py-2.5 text-center text-[10px] font-black text-slate-500 uppercase tracking-wider w-16">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {tratamientosRecibidos.map((tr, index) => (
                  <tr key={`${tr.id}-${index}`} className="hover:bg-slate-50/40 transition-colors animate-in fade-in duration-100">
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: Amikacina"
                        value={tr.medicamento}
                        onChange={(e) => onUpdateTratamiento(tr.id, 'medicamento', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/45 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white font-semibold transition-all"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: 15 mg/kg"
                        value={tr.dosis}
                        onChange={(e) => onUpdateTratamiento(tr.id, 'dosis', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/45 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white transition-all"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: EV"
                        value={tr.via}
                        onChange={(e) => onUpdateTratamiento(tr.id, 'via', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/45 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white transition-all"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        required
                        placeholder="Ej: c/24h por 5 días"
                        value={tr.tiempo}
                        onChange={(e) => onUpdateTratamiento(tr.id, 'tiempo', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/45 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white transition-all"
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => onRemoveTratamiento(tr.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50/80 transition-colors cursor-pointer"
                        title="Eliminar medicamento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* BLOQUE B: Buscador Predictivo de Procedimientos CPTS */}
      <div className="space-y-4 pt-2">
        <div>
          <span className="text-xs font-bold text-slate-750 uppercase tracking-wider block">
            Buscador Predictivo de Procedimientos CPTS (Minsa)
          </span>
          <span className="text-[10px] text-slate-400 block font-medium">
            Registre lavados, extubaciones, punciones, transfusiones o monitoreos con codificación oficial
          </span>
        </div>

        {/* Search bar input container */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            value={criterioBusqueda}
            onChange={(e) => {
              setCriterioBusqueda(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Busque un procedimiento ejecutado... (ej: TRANSFUSION, INTUBACION, PUNCION)"
            className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-10 py-3 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white shadow-xs transition-all placeholder:text-slate-400"
          />
          {criterioBusqueda.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setCriterioBusqueda('')}
              className="absolute inset-y-0 right-3 flex items-center text-xs text-slate-400 hover:text-slate-650 cursor-pointer font-bold"
            >
              Limpiar
            </button>
          )}

          {/* Autocomplete floating list */}
          {showResults && (
            <>
              <div className="absolute z-50 left-0 w-full bg-white mt-1 border border-slate-100 rounded-xl shadow-xl max-h-64 overflow-y-auto divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-120">
                {(isLoading || isFetching) && criterioDebounced.trim().length >= 3 && (
                  <div key="cpts-loading-indicator" className="flex items-center gap-2 p-3 bg-slate-50/50">
                    <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin shrink-0" />
                    <span className="text-[11px] font-bold text-blue-800 animate-pulse uppercase tracking-wide">
                      Buscando en el catálogo CPTS del INSN...
                    </span>
                  </div>
                )}
                {queryResults.length === 0 ? (
                  <div key="cpts-no-results" className="p-4 text-center text-slate-500 text-xs">
                    Sin coincidencias del catálogo de procedimientos para "{criterioDebounced}".
                  </div>
                ) : (
                  queryResults.map((item, index) => {
                    const code = item.codigoCpm || item.codigo || '';
                    const procDesc = item.descripcion || item.procedimiento || '';
                    return (
                      <button
                        type="button"
                        key={`cpts-item-${code}-${index}`}
                        onClick={() => handleSelectProcedimiento(item)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50/80 flex items-center gap-3 transition-colors text-xs text-slate-700 cursor-pointer"
                      >
                        <span className="shrink-0 px-2 py-0.5 text-[10px] font-mono font-black rounded-lg bg-blue-50 text-blue-800 border border-blue-100 uppercase tracking-wide shadow-xs">
                          {code}
                        </span>
                        <span className="font-extrabold text-slate-800 uppercase tracking-tight line-clamp-1">
                          {procDesc}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setShowDropdown(false)} 
              />
            </>
          )}
        </div>

        {/* Selected procedures grid/list */}
        <div className="mt-4 space-y-2">
          {procedimientosTerapeuticos.length === 0 ? (
            <div className="text-center py-5 border border-dashed border-slate-150 rounded-xl bg-slate-50/30">
              <span className="text-xs text-slate-400 italic">No se han registrado procedimientos CPTS para esta atención.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {procedimientosTerapeuticos.map((item, index) => (
                <div 
                  key={`${item.id}-${index}`} 
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-white shadow-xs hover:border-slate-200 transition-all duration-150 animate-in fade-in zoom-in-95 duration-100"
                >
                  <div className="flex items-start gap-2.5 flex-1 min-w-0 pr-3">
                    <span className="shrink-0 px-2 py-0.5 text-[10px] font-mono font-black rounded-md bg-slate-100 text-slate-800 border border-slate-200 uppercase tracking-wider">
                      {item.codigoCpts || 'S/N'}
                    </span>
                    <div className="min-w-0">
                      {/* Interactive inline editing logic */}
                      <input
                        type="text"
                        value={item.procedimiento}
                        onChange={(e) => onUpdateProcedimiento(item.id, 'procedimiento', e.target.value)}
                        className="w-full text-xs font-bold text-slate-800 bg-transparent border-0 p-0 focus:ring-0 focus:outline-hidden transition-all truncate uppercase tracking-tight hover:underline focus:underline"
                        title="Haga clic para editar descripción"
                      />
                      <input
                        type="hidden"
                        value={item.codigoCpts}
                        onChange={(e) => onUpdateProcedimiento(item.id, 'codigoCpts', e.target.value)}
                      />
                      <span className="text-[9px] text-slate-400 block font-medium uppercase mt-0.5">
                        Procedimiento de egreso
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveProcedimiento(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 cursor-pointer shrink-0 transition-all duration-100"
                    title="Eliminar procedimiento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
