import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Loader2, Trash2, Plus, ActivitySquare, Heart, Sparkles } from 'lucide-react';
import { apiClient } from '../../../../../../shared/api/client';
import { 
  ExamenIngresoState, 
  DiagnosticoCie10, 
  ApiResponseDiagnosticos,
  ConstantesVitales,
  PEDIATRIC_CIE10_CATALOG
} from '../types';

interface SeccionExamenIngresoProps {
  data: ExamenIngresoState;
  onChange: (updatedData: ExamenIngresoState) => void;
}

export function SeccionExamenIngreso({
  data,
  onChange,
}: SeccionExamenIngresoProps) {
  const [criterioBusqueda, setCriterioBusqueda] = useState('');
  const [criterioDebounced, setCriterioDebounced] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setCriterioDebounced(criterioBusqueda);
    }, 350);

    return () => {
      clearTimeout(handler);
    };
  }, [criterioBusqueda]);

  const [criterioNutri, setCriterioNutri] = useState('');
  const [criterioNutriDebounced, setCriterioNutriDebounced] = useState('');
  const [showNutriDropdown, setShowNutriDropdown] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setCriterioNutriDebounced(criterioNutri);
    }, 350);

    return () => {
      clearTimeout(handler);
    };
  }, [criterioNutri]);

  const { data: apiResponse, isLoading, isFetching } = useQuery<ApiResponseDiagnosticos>({
    queryKey: ['diagnosticos', 'buscar', criterioDebounced],
    queryFn: async () => {
      try {
        const baseURL = apiClient.defaults.baseURL || '';
        const hasApiSuffix = baseURL.endsWith('/api') || baseURL.endsWith('/api/');
        const requestPath = hasApiSuffix ? 'diagnosticos/buscar-predictivo' : 'api/diagnosticos/buscar-predictivo';
        
        const response = await apiClient.get<ApiResponseDiagnosticos>(requestPath, {
          params: { criterio: criterioDebounced }
        });
        return response.data;
      } catch (err) {
        console.warn('Usando catálogo fallback local del INSN por indisponibilidad de backend:', err);
        const term = criterioDebounced.toUpperCase();
        const filtered = PEDIATRIC_CIE10_CATALOG.filter(
          item => item.codigoCie10.includes(term) || item.descripcion.includes(term)
        );
        return {
          success: true,
          message: "Fallback local habilitado",
          data: filtered
        };
      }
    },
    enabled: criterioDebounced.trim().length >= 3,
    staleTime: 1000 * 60 * 5,
  });

  const handleVitalChange = (field: keyof ConstantesVitales, value: string) => {
    onChange({
      ...data,
      constantesVitales: {
        ...data.constantesVitales,
        [field]: value
      }
    });
  };

  const handleSelectDiagnostico = (diag: DiagnosticoCie10) => {
    if (data.diagnosticosIngreso.some(item => item.codigoCie10 === diag.codigoCie10)) {
      setCriterioBusqueda('');
      setShowDropdown(false);
      return;
    }
    onChange({
      ...data,
      diagnosticosIngreso: [...data.diagnosticosIngreso, diag]
    });
    setCriterioBusqueda('');
    setShowDropdown(false);
  };

  const handleRemoveDiagnostico = (codigoCie10: string) => {
    onChange({
      ...data,
      diagnosticosIngreso: data.diagnosticosIngreso.filter(item => item.codigoCie10 !== codigoCie10)
    });
  };

  const { data: apiResponseNutri, isLoading: isLoadingNutri, isFetching: isFetchingNutri } = useQuery<ApiResponseDiagnosticos>({
    queryKey: ['diagnosticosNutriSearch', criterioNutriDebounced],
    queryFn: async () => {
      try {
        const baseURL = apiClient.defaults.baseURL || '';
        const hasApiSuffix = baseURL.endsWith('/api') || baseURL.endsWith('/api/');
        const requestPath = hasApiSuffix ? 'diagnosticos/buscar-predictivo' : 'api/diagnosticos/buscar-predictivo';
        
        const response = await apiClient.get<ApiResponseDiagnosticos>(requestPath, {
          params: { criterio: criterioNutriDebounced }
        });
        return response.data;
      } catch (err) {
        console.warn('Usando catálogo fallback local del INSN para diagnóstico nutricional predictivo:', err);
        const term = criterioNutriDebounced.toUpperCase();
        const filtered = PEDIATRIC_CIE10_CATALOG.filter(
          item => item.codigoCie10.includes(term) || item.descripcion.includes(term)
        );
        return {
          success: true,
          message: "Fallback local habilitado",
          data: filtered
        };
      }
    },
    enabled: criterioNutriDebounced.trim().length >= 3 && showNutriDropdown,
    staleTime: 1000 * 60 * 5,
  });

  const handleSelectNutricional = (diag: DiagnosticoCie10) => {
    const textToAdd = `${diag.descripcion} (CIE-10: ${diag.codigoCie10})`;
    if (data.diagnosticosNutricionales.includes(textToAdd)) {
      setCriterioNutri('');
      setShowNutriDropdown(false);
      return;
    }
    onChange({
      ...data,
      diagnosticosNutricionales: [...data.diagnosticosNutricionales, textToAdd]
    });
    setCriterioNutri('');
    setShowNutriDropdown(false);
  };

  const handleAddManualNutricional = () => {
    if (!criterioNutri.trim()) return;
    const textToAdd = criterioNutri.trim().toUpperCase().includes('CIE-10')
      ? criterioNutri.trim()
      : `${criterioNutri.trim()} (CIE-10: E46)`; // E46 Nutrition fallback
    
    if (data.diagnosticosNutricionales.includes(textToAdd)) {
      setCriterioNutri('');
      setShowNutriDropdown(false);
      return;
    }
    onChange({
      ...data,
      diagnosticosNutricionales: [...data.diagnosticosNutricionales, textToAdd]
    });
    setCriterioNutri('');
    setShowNutriDropdown(false);
  };

  const handleRemoveNutricional = (index: number) => {
    onChange({
      ...data,
      diagnosticosNutricionales: data.diagnosticosNutricionales.filter((_, idx) => idx !== index)
    });
  };

  const diagnosesResults = apiResponse?.data || [];
  const showResults = criterioDebounced.trim().length >= 3 && showDropdown;

  const nutriResults = apiResponseNutri?.data || [];
  const showNutriResults = criterioNutriDebounced.trim().length >= 3 && showNutriDropdown;

  return (
    <div id="seccion-3" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <ActivitySquare className="w-5 h-5 text-blue-600 animate-pulse" />
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">
            Examen Clínico e Ingreso (Signos Vitales y Diagnósticos)
          </h4>
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
          TanStack Query v5 / Tan IPRESS
        </span>
      </div>

      {/* Bloque A: Constantes Vitales (Grilla de Alta Densidad) */}
      <div className="space-y-3">
        <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
          Bloque A: Constantes Vitales al Ingreso
        </span>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          
          {/* Peso */}
          <div className="space-y-1.5">
            <label htmlFor="vital-peso" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Peso *
            </label>
            <div className="flex rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden bg-white">
              <input
                id="vital-peso"
                type="text"
                required
                placeholder="0.0"
                value={data.constantesVitales.peso}
                onChange={(e) => handleVitalChange('peso', e.target.value)}
                className="min-w-0 flex-1 px-3 py-1.5 text-xs text-center font-black text-slate-800 border-0 focus:ring-0 focus:outline-hidden bg-transparent"
              />
              <span className="bg-slate-50 text-slate-400 text-[10px] font-bold px-2.5 border-l border-slate-200 flex items-center shrink-0">
                kg
              </span>
            </div>
          </div>

          {/* Talla */}
          <div className="space-y-1.5">
            <label htmlFor="vital-talla" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Talla *
            </label>
            <div className="flex rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden bg-white">
              <input
                id="vital-talla"
                type="text"
                required
                placeholder="0.0"
                value={data.constantesVitales.talla}
                onChange={(e) => handleVitalChange('talla', e.target.value)}
                className="min-w-0 flex-1 px-3 py-1.5 text-xs text-center font-black text-slate-800 border-0 focus:ring-0 focus:outline-hidden bg-transparent"
              />
              <span className="bg-slate-50 text-slate-400 text-[10px] font-bold px-2.5 border-l border-slate-200 flex items-center shrink-0">
                cm
              </span>
            </div>
          </div>

          {/* FC */}
          <div className="space-y-1.5">
            <label htmlFor="vital-fc" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              FC (Frec. Card) *
            </label>
            <div className="flex rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden bg-white">
              <input
                id="vital-fc"
                type="text"
                required
                placeholder="0"
                value={data.constantesVitales.fc}
                onChange={(e) => handleVitalChange('fc', e.target.value)}
                className="min-w-0 flex-1 px-3 py-1.5 text-xs text-center font-black text-slate-800 border-0 focus:ring-0 focus:outline-hidden bg-transparent"
              />
              <span className="bg-slate-50 text-slate-400 text-[10px] font-bold px-2.5 border-l border-slate-200 flex items-center shrink-0">
                lpm
              </span>
            </div>
          </div>

          {/* FR */}
          <div className="space-y-1.5">
            <label htmlFor="vital-fr" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              FR (Frec. Resp) *
            </label>
            <div className="flex rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden bg-white">
              <input
                id="vital-fr"
                type="text"
                required
                placeholder="0"
                value={data.constantesVitales.fr}
                onChange={(e) => handleVitalChange('fr', e.target.value)}
                className="min-w-0 flex-1 px-3 py-1.5 text-xs text-center font-black text-slate-800 border-0 focus:ring-0 focus:outline-hidden bg-transparent"
              />
              <span className="bg-slate-50 text-slate-400 text-[10px] font-bold px-2.5 border-l border-slate-200 flex items-center shrink-0">
                rpm
              </span>
            </div>
          </div>

          {/* Temperatura */}
          <div className="space-y-1.5">
            <label htmlFor="vital-temperatura" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Temperatura *
            </label>
            <div className="flex rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden bg-white">
              <input
                id="vital-temperatura"
                type="text"
                required
                placeholder="36"
                value={data.constantesVitales.temperatura}
                onChange={(e) => handleVitalChange('temperatura', e.target.value)}
                className="min-w-0 flex-1 px-3 py-1.5 text-xs text-center font-black text-slate-800 border-0 focus:ring-0 focus:outline-hidden bg-transparent"
              />
              <span className="bg-slate-50 text-slate-400 text-[10px] font-bold px-2.5 border-l border-slate-200 flex items-center shrink-0">
                °C
              </span>
            </div>
          </div>

          {/* Presión Arterial */}
          <div className="space-y-1.5">
            <label htmlFor="vital-presionArterial" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Presión Art. *
            </label>
            <div className="flex rounded-lg border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden bg-white">
              <input
                id="vital-presionArterial"
                type="text"
                required
                placeholder="100/60"
                value={data.constantesVitales.presionArterial}
                onChange={(e) => handleVitalChange('presionArterial', e.target.value)}
                className="min-w-0 flex-1 px-3 py-1.5 text-xs text-center font-black text-slate-800 border-0 focus:ring-0 focus:outline-hidden bg-transparent"
              />
              <span className="bg-slate-50 text-slate-400 text-[10px] font-bold px-2.5 border-l border-slate-200 flex items-center shrink-0">
                mmHg
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Main clinical diagnostic search area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
        
        {/* CIE-10 Search & Selected diagnostics */}
        <div className="space-y-3 relative">
          <div className="space-y-0.5">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
              Bloque B: Buscador CIE-10 Predictivo (INSN)
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              Escriba el código CIE-10 o descripción (mínimo 3 letras) para consultar
            </span>
          </div>

          {/* Search Box with Search Icon */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              id="cie10-search-input"
              placeholder="Ej: A09, E86, Gastroenteritis..."
              value={criterioBusqueda}
              onChange={(e) => {
                setCriterioBusqueda(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 transition-all font-medium text-slate-800"
            />
            {(isLoading || isFetching) && criterioDebounced.trim().length >= 3 && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
              </div>
            )}
          </div>

          {/* Dropdown Floating Results Panel */}
          {showResults && (
            <div className="absolute z-50 left-0 w-full bg-white mt-1 rounded-xl shadow-xl border border-slate-100 max-h-60 overflow-y-auto divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-150">
              
              {/* Loader Header */}
              {(isLoading || isFetching) && (
                <div className="p-2.5 bg-slate-50 flex items-center gap-2 text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                  <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
                  <span>Buscando en el catálogo del INSN...</span>
                </div>
              )}

              {diagnosesResults.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-xs font-bold">
                  Sin resultados coincidentes para "{criterioDebounced}"
                </div>
              ) : (
                diagnosesResults.map((diag) => (
                  <button
                    type="button"
                    key={diag.codigoCie10}
                    onClick={() => handleSelectDiagnostico(diag)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50/80 flex items-center gap-3 transition-colors text-xs text-slate-700 cursor-pointer"
                  >
                    <span className="shrink-0 px-2 py-0.5 text-[10px] font-mono font-black rounded-md bg-blue-100/70 text-blue-800 border border-blue-200/50 uppercase tracking-wide">
                      {diag.codigoCie10}
                    </span>
                    <span className="font-extrabold text-slate-900 uppercase tracking-tight line-clamp-1">
                      {diag.descripcion}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Outside click closer overlay (portal-like transparent backdrop) */}
          {showDropdown && criterioBusqueda.trim().length > 0 && (
            <div 
              className="fixed inset-0 z-40 bg-transparent" 
              onClick={() => setShowDropdown(false)} 
            />
          )}

          {/* Lista de Diagnósticos Agregados */}
          <div className="pt-2 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Diagnósticos Clínicos Seleccionados ({data.diagnosticosIngreso.length})
            </span>
            {data.diagnosticosIngreso.length === 0 ? (
              <div className="bg-slate-50/40 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                <p className="text-[11px] text-slate-450 font-bold">Búsqueda vacía. Ingrese códigos CIE-10.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {data.diagnosticosIngreso.map((item, index) => (
                  <div 
                    key={item.codigoCie10} 
                    className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all animate-in fade-in duration-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">#{index + 1}</span>
                      <span className="px-2 py-0.5 text-[9px] font-mono font-black bg-blue-50 text-blue-700 border border-blue-100 rounded-md uppercase tracking-wider shrink-0">
                        {item.codigoCie10}
                      </span>
                      <span className="text-[11px] text-slate-800 font-extrabold uppercase tracking-tight truncate">
                        {item.descripcion}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDiagnostico(item.codigoCie10)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-all cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Diagnóstico Nutricional */}
        <div className="space-y-3 relative">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                Diagnóstico Nutricional de Ingreso Predictivo
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                Consigne la valoración ponderal de ingreso (mínimo 3 letras o CIE-10)
              </span>
            </div>
            {criterioNutri.trim().length > 0 && (
              <button
                type="button"
                onClick={handleAddManualNutricional}
                className="px-2.5 py-1 text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-lg flex items-center gap-0.5 cursor-pointer transition-all active:scale-97 animate-in fade-in zoom-in-95 duration-100"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar manual</span>
              </button>
            )}
          </div>

          {/* Search Box with Search Icon */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Ej: E44, Eutrófico, Desnutrición..."
              value={criterioNutri}
              onChange={(e) => {
                setCriterioNutri(e.target.value);
                setShowNutriDropdown(true);
              }}
              onFocus={() => setShowNutriDropdown(true)}
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 transition-all font-medium text-slate-800"
            />
            {(isLoadingNutri || isFetchingNutri) && criterioNutriDebounced.trim().length >= 3 && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
              </div>
            )}
          </div>

          {/* Dropdown Floating Results Panel */}
          {showNutriResults && (
            <div className="absolute z-50 left-0 w-full bg-white mt-1 rounded-xl shadow-xl border border-slate-100 max-h-48 overflow-y-auto divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-150">
              
              {/* Loader Header */}
              {(isLoadingNutri || isFetchingNutri) && (
                <div className="p-2.5 bg-slate-50 flex items-center gap-2 text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                  <Loader2 className="w-3" />
                  <span>Buscando en catálogo nutricional...</span>
                </div>
              )}

              {nutriResults.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-xs font-bold">
                  Sin registros coincidentes para "{criterioNutriDebounced}"
                </div>
              ) : (
                nutriResults.map((diag) => (
                  <button
                    type="button"
                    key={diag.codigoCie10}
                    onClick={() => handleSelectNutricional(diag)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50/80 flex items-center gap-3 transition-colors text-xs text-slate-700 cursor-pointer"
                  >
                    <span className="shrink-0 px-2 py-0.5 text-[10px] font-mono font-black rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wide">
                      {diag.codigoCie10}
                    </span>
                    <span className="font-extrabold text-slate-900 uppercase tracking-tight line-clamp-1">
                      {diag.descripcion}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Backdrop for closure */}
          {showNutriDropdown && criterioNutri.trim().length > 0 && (
            <div 
              className="fixed inset-0 z-40 bg-transparent" 
              onClick={() => setShowNutriDropdown(false)} 
            />
          )}

          {/* Selected Diagnoses List */}
          <div className="pt-2 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Valoraciones Nutricionales Seleccionadas ({data.diagnosticosNutricionales.length})
            </span>
            {data.diagnosticosNutricionales.length === 0 ? (
              <div className="bg-slate-50/40 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                <p className="text-[11px] text-slate-450 font-bold">Búsqueda vacía. Ingrese términos de nutrición.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {data.diagnosticosNutricionales.map((item, index) => {
                  // Extract CIE-10 code for visual badge if present in the string
                  const codeMatch = item.match(/\b(E\d{2}(?:\.\d)?)\b/i);
                  const code = codeMatch ? codeMatch[1].toUpperCase() : null;
                  const desc = codeMatch 
                    ? item.replace(/\(CIE-10:\s*[E\d\.]+\)/gi, '').trim()
                    : item;

                  return (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all animate-in fade-in duration-100"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <span className="text-[10px] font-mono text-slate-400 font-bold">#{index + 1}</span>
                        {code && (
                          <span className="px-2 py-0.5 text-[9px] font-mono font-black bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md uppercase tracking-wider shrink-0">
                            {code}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-800 font-extrabold uppercase tracking-tight truncate">
                          {desc}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveNutricional(index)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-all cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}


