import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardCheck, Plus, Trash2, Search, Loader2, Sparkles, CheckCircle, FileCheck, ShieldAlert, Award, X, Lock, Fingerprint, ShieldCheck } from 'lucide-react';
import { apiClient } from '../../../../../../shared/api/client';
import { 
  DiagnosticoItem, 
  EpicrisisFormData, 
  ApiResponseDiagnosticos,
  PEDIATRIC_CIE10_CATALOG 
} from '../types';

// ==========================================
// C# ENUM MAPPINGS & DATA CONTRACTS (USER REQUESTED)
// ==========================================
export type CondicionEgresoId = 1 | 2 | 3 | 4 | 5;
export const CONDICION_EGRESO_MAP: Record<CondicionEgresoId, string> = {
  1: 'Curado',
  2: 'Mejorado',
  3: 'Empeorado',
  4: 'Estacionario',
  5: 'Fallecido'
};

export type TipoAltaId = 1 | 2 | 3 | 4 | 5;
export const TIPO_ALTA_MAP: Record<TipoAltaId, string> = {
  1: 'Medica',
  2: 'Voluntaria',
  3: 'Transparencia',
  4: 'Fallecido',
  5: 'Necropsia'
};

export interface DiagnosticoAlta {
  diagnostico: string;
  codigo: string;
}

export interface AltaEgresoState {
  diagnosticosAlta: DiagnosticoAlta[];
  diagnosticosAltaNutricional: DiagnosticoAlta[];
  condicionEgreso: CondicionEgresoId;
  tipoAlta: TipoAltaId;
  pronostico: string;
  pendientes: string; // Exámenes Auxiliares o Tareas Pendientes
  indicacionesAlta: string;
  personalSalud: {
    internoNombre: string; internoFirmado: boolean;
    residenteNombre: string; residenteFirmado: boolean;
    tratanteNombre: string; tratanteFirmado: boolean;
  };
}

// Props supporting BOTH user-requested model and backwards compatibility with existing parent form
interface SeccionAltaEgresoProps {
  // New clean contract requested by the user
  data?: AltaEgresoState;
  onChange?: (updatedData: AltaEgresoState) => void;

  // Compatibility with current template (EpicrisisForm.tsx)
  formData?: EpicrisisFormData;
  diagnosticosAlta?: DiagnosticoItem[];
  altasNutricionales?: string[];
  handleInputChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onAddDiagAlta?: (diag: { codigoCie10: string; descripcion: string }) => void;
  onRemoveDiagAlta?: (id: string) => void;
  onAddAltaNutricional?: () => void;
  onRemoveAltaNutricional?: (index: number) => void;
  onUpdateAltaNutricional?: (index: number, value: string) => void;

  // Signatures sync with parent
  isTratanteSigned?: boolean;
  signedTratanteDni?: string;
  onTratanteSignToggle?: (signed: boolean, Dni?: string) => void;
}

export function SeccionAltaEgreso({
  data,
  onChange,
  formData,
  diagnosticosAlta = [],
  altasNutricionales = [],
  handleInputChange,
  onAddDiagAlta,
  onRemoveDiagAlta,
  onAddAltaNutricional,
  onRemoveAltaNutricional,
  onUpdateAltaNutricional,
  isTratanteSigned,
  signedTratanteDni: signedTratanteDniProp,
  onTratanteSignToggle,
}: SeccionAltaEgresoProps) {
  const [criterioBusqueda, setCriterioBusqueda] = useState('');
  const [criterioDebounced, setCriterioDebounced] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const [criterioNutri, setCriterioNutri] = useState('');
  const [criterioNutriDebounced, setCriterioNutriDebounced] = useState('');
  const [showNutriDropdown, setShowNutriDropdown] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setCriterioNutriDebounced(criterioNutri);
    }, 350);

    return () => clearTimeout(handler);
  }, [criterioNutri]);

  // States for Treating Doctor signature modal
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [dni, setDni] = useState('');
  const [password, setPassword] = useState('');
  const [isTratanteSignedState, setIsTratanteSignedState] = useState(false);
  const [signedTratanteDniState, setSignedTratanteDniState] = useState('');
  const [dniError, setDniError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const isTratanteSignedEffective = isTratanteSigned !== undefined ? isTratanteSigned : isTratanteSignedState;
  const signedTratanteDniEffective = signedTratanteDniProp !== undefined ? signedTratanteDniProp : signedTratanteDniState;

  // Debouce query search
  useEffect(() => {
    const handler = setTimeout(() => {
      setCriterioDebounced(criterioBusqueda);
    }, 350);

    return () => clearTimeout(handler);
  }, [criterioBusqueda]);

  // Query high-release predictive diagnostics matching CIE-10
  const { data: apiResponse, isLoading, isFetching } = useQuery<ApiResponseDiagnosticos>({
    queryKey: ['diagnosticosAlta', 'buscar', criterioDebounced],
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
        console.warn('Usando catálogo fallback local del INSN para diagnósticos de alta.', err);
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
    enabled: showDropdown && criterioDebounced.trim().length >= 3,
    staleTime: 1000 * 60 * 5,
  });

  const handleSelectDiagnostico = (diag: { codigoCie15?: string; codigoCie10: string; descripcion: string }) => {
    if (data && onChange) {
      const updated = {
        ...data,
        diagnosticosAlta: [
          ...data.diagnosticosAlta,
          { codigo: diag.codigoCie10, diagnostico: diag.descripcion }
        ]
      };
      onChange(updated);
    } else if (onAddDiagAlta) {
      onAddDiagAlta({ codigoCie10: diag.codigoCie10, descripcion: diag.descripcion });
    }
    setCriterioBusqueda('');
    setShowDropdown(false);
  };

  const handleRemoveDiag = (idOrIndex: string | number) => {
    if (data && onChange) {
      const idx = typeof idOrIndex === 'number' ? idOrIndex : parseInt(idOrIndex, 10);
      const filtered = data.diagnosticosAlta.filter((_, i) => i !== idx);
      onChange({ ...data, diagnosticosAlta: filtered });
    } else if (onRemoveDiagAlta && typeof idOrIndex === 'string') {
      onRemoveDiagAlta(idOrIndex);
    }
  };

  const { data: apiResponseNutri, isLoading: isLoadingNutri, isFetching: isFetchingNutri } = useQuery<ApiResponseDiagnosticos>({
    queryKey: ['diagnosticosNutriAltaSearch', criterioNutriDebounced],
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
        console.warn('Usando catálogo fallback local del INSN para diagnóstico nutricional de alta:', err);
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
    enabled: showNutriDropdown && criterioNutriDebounced.trim().length >= 3,
    staleTime: 1000 * 60 * 5,
  });

  const handleSelectNutricional = (diag: { codigoCie10: string; descripcion: string }) => {
    if (data && onChange) {
      if (data.diagnosticosAltaNutricional.some(item => item.codigo === diag.codigoCie10)) {
        setCriterioNutri('');
        setShowNutriDropdown(false);
        return;
      }
      const updated = {
        ...data,
        diagnosticosAltaNutricional: [
          ...data.diagnosticosAltaNutricional,
          { codigo: diag.codigoCie10, diagnostico: diag.descripcion }
        ]
      };
      onChange(updated);
    } else {
      const textVal = `${diag.descripcion} (CIE-10: ${diag.codigoCie10})`;
      if (altasNutricionales.includes(textVal)) {
        setCriterioNutri('');
        setShowNutriDropdown(false);
        return;
      }
      onAddAltaNutricional?.();
      onUpdateAltaNutricional?.(altasNutricionales.length, textVal);
    }
    setCriterioNutri('');
    setShowNutriDropdown(false);
  };

  const handleAddManualNutricional = () => {
    if (!criterioNutri.trim()) return;
    const textToAdd = criterioNutri.trim();
    const codeMatch = textToAdd.match(/\b(E\d{2}(?:\.\d)?)\b/i);
    const code = codeMatch ? codeMatch[1].toUpperCase() : "E46";
    const desc = codeMatch ? textToAdd.replace(codeMatch[0], '').replace(/[()]/g, '').trim() : textToAdd;

    if (data && onChange) {
      if (data.diagnosticosAltaNutricional.some(item => item.diagnostico.toLowerCase() === desc.toLowerCase())) {
        setCriterioNutri('');
        setShowNutriDropdown(false);
        return;
      }
      const updated = {
        ...data,
        diagnosticosAltaNutricional: [
          ...data.diagnosticosAltaNutricional,
          { codigo: code, diagnostico: desc }
        ]
      };
      onChange(updated);
    } else {
      const textVal = `${desc} (CIE-10: ${code})`;
      if (altasNutricionales.includes(textVal)) {
        setCriterioNutri('');
        setShowNutriDropdown(false);
        return;
      }
      onAddAltaNutricional?.();
      onUpdateAltaNutricional?.(altasNutricionales.length, textVal);
    }
    setCriterioNutri('');
    setShowNutriDropdown(false);
  };

  const handleRemoveNutriIndex = (idx: number) => {
    if (data && onChange) {
      const updated = {
        ...data,
        diagnosticosAltaNutricional: data.diagnosticosAltaNutricional.filter((_, i) => i !== idx)
      };
      onChange(updated);
    } else {
      onRemoveAltaNutricional?.(idx);
    }
  };

  const nutriResults = apiResponseNutri?.data || [];
  const showNutriResults = criterioNutriDebounced.trim().length >= 3 && showNutriDropdown;

  // State mapping helpers
  const getResolvedCondicionEgreso = () => {
    if (data) {
      return String(data.condicionEgreso);
    }
    const val = getFieldVal('condicionEgreso');
    if (val === 'Curado' || val === '1') return '1';
    if (val === 'Mejorado' || val === '2') return '2';
    if (val === 'Empeorado' || val === '3') return '3';
    if (val === 'Estacionario' || val === '4') return '4';
    if (val === 'Fallecido' || val === '5') return '5';
    return '2'; // default Mejorado
  };

  const getResolvedTipoAlta = () => {
    if (data) {
      return String(data.tipoAlta);
    }
    const val = getFieldVal('tipoAlta');
    if (val === 'Medica' || val === 'Médica Autorizada' || val === '1') return '1';
    if (val === 'Voluntaria' || val === '2') return '2';
    if (val === 'Transparencia' || val === '3') return '3';
    if (val === 'Fallecido' || val === '4') return '4';
    if (val === 'Necropsia' || val === '5') return '5';
    return '1'; // default Medica
  };

  const getResolvedPronostico = () => {
    const val = getFieldVal('pronostico');
    if (!val) return 'Favorable';
    return val;
  };

  const getFieldVal = (name: keyof EpicrisisFormData | keyof AltaEgresoState) => {
    if (data) {
      return (data as any)[name] || '';
    }
    if (formData) {
      return (formData as any)[name] || '';
    }
    return '';
  };

  const handleFieldChange = (name: string, val: string) => {
    if (data && onChange) {
      if (name === 'condicionEgreso') {
        onChange({ ...data, condicionEgreso: parseInt(val, 10) as CondicionEgresoId });
      } else if (name === 'tipoAlta') {
        onChange({ ...data, tipoAlta: parseInt(val, 10) as TipoAltaId });
      } else {
        onChange({ ...data, [name]: val });
      }
    } else if (handleInputChange) {
      handleInputChange({
        target: { name, value: val }
      } as React.ChangeEvent<any>);
    }
  };

  const handleSignatureNameChange = (role: 'interno' | 'residente' | 'tratante', name: string) => {
    if (data && onChange) {
      const updatedPersonal = { ...data.personalSalud };
      if (role === 'interno') updatedPersonal.internoNombre = name;
      if (role === 'residente') updatedPersonal.residenteNombre = name;
      if (role === 'tratante') updatedPersonal.tratanteNombre = name;
      onChange({ ...data, personalSalud: updatedPersonal });
    } else if (handleInputChange) {
      const mappedFieldName = role === 'interno' ? 'firmaInternoNombre' : role === 'residente' ? 'firmaResidenteNombre' : 'firmaTratanteNombre';
      handleInputChange({
        target: { name: mappedFieldName, value: name }
      } as React.ChangeEvent<any>);
    }
  };

  const isSigned = (role: 'interno' | 'residente' | 'tratante') => {
    if (data) {
      if (role === 'interno') return data.personalSalud.internoFirmado;
      if (role === 'residente') return data.personalSalud.residenteFirmado;
      if (role === 'tratante') return data.personalSalud.tratanteFirmado;
    }
    if (role === 'tratante') {
      return isTratanteSignedEffective;
    }
    return false; // Interno and Resident do not sign, they only input names
  };

  const diagnosesResults = apiResponse?.data || [];
  const showResults = criterioDebounced.trim().length >= 3 && showDropdown;

  return (
    <div id="seccion-6" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-8">
      
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 id="seccion-6-titulo" className="text-sm font-black text-slate-800 uppercase tracking-wide">
              Epicrisis de Alta, Egreso Clínico y Plan Ambulatorio
            </h4>
            <span className="text-[10px] text-slate-400 block font-medium">
              Cierre legal, catálogo CIE-10, tareas pendientes y control de firmas de responsabilidad médica
            </span>
          </div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider self-start sm:self-center">
          Alta Médica Definitiva
        </span>
      </div>

      {/* Grid of diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CIE-10 Search & Selected high-release diagnostics */}
        <div className="space-y-3 relative">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Diagnósticos Médicos Definitivos de Egreso *
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              Escriba código CIE-10 o descripción (mínimo 3 letras) para buscar e incorporar
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              id="alta-cie10-search-input"
              placeholder="Ej: A09, E86, Gastroenteritis..."
              value={criterioBusqueda}
              onChange={(e) => {
                setCriterioBusqueda(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="w-full pl-9 pr-8 py-2.5 text-xs bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 transition-all font-medium text-slate-800"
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
            {(isLoading || isFetching) && criterioDebounced.trim().length >= 3 && (
              <div className="absolute inset-y-0 right-0 pr-10 flex items-center">
                <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
              </div>
            )}
          </div>

          {/* Dropdown Floating Results Panel */}
          {showResults && (
            <>
              <div className="absolute z-50 left-0 w-full bg-white mt-1 rounded-xl shadow-xl border border-slate-100 max-h-60 overflow-y-auto divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-120">
                
                {(isLoading || isFetching) && (
                  <div className="p-2.5 bg-slate-50 flex items-center gap-2 text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                    <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
                    <span>Buscando en el catálogo del INSN...</span>
                  </div>
                )}

                {diagnosesResults.length === 0 ? (
                  <div className="p-4 text-center text-slate-550 text-xs font-bold">
                    Sin resultados para "{criterioDebounced}"
                  </div>
                ) : (
                  diagnosesResults.map((diag) => (
                    <button
                      type="button"
                      key={diag.codigoCie10}
                      onClick={() => handleSelectDiagnostico({ codigoCie10: diag.codigoCie10, descripcion: diag.descripcion })}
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
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setShowDropdown(false)} 
              />
            </>
          )}

          {/* Selected Definite High Diagnostics (List) */}
          <div className="pt-2 space-y-2">
            {data && data.diagnosticosAlta.length === 0 ? (
              <div key="empty-diags-alta-key" className="bg-slate-50/40 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                <p className="text-[11px] text-slate-450 font-bold">Búsqueda vacía. Ingrese códigos CIE-10 para el alta.</p>
              </div>
            ) : !data && diagnosticosAlta.length === 0 ? (
              <div key="empty-diags-alta-key-comp" className="bg-slate-50/40 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                <p className="text-[11px] text-slate-450 font-bold">Búsqueda vacía. Ingrese códigos CIE-10 para el alta.</p>
              </div>
            ) : (
              <div key="loaded-diags-alta-key" className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {/* Mode A: New State */}
                {data && data.diagnosticosAlta.map((item, idx) => (
                  <div 
                    key={`new-diag-alta-item-${item.codigo}-${idx}`}
                    className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all animate-in fade-in duration-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">#{idx + 1}</span>
                      <span className="px-2 py-0.5 text-[9px] font-mono font-black bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md uppercase tracking-wider shrink-0">
                        {item.codigo}
                      </span>
                      <span className="text-[11px] text-slate-800 font-extrabold uppercase tracking-tight truncate">
                        {item.diagnostico}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDiag(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-all cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Mode B: Backward compatibility */}
                {!data && diagnosticosAlta.map((item, idx) => (
                  <div 
                    key={`old-diag-alta-item-${item.id}-${idx}`}
                    className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all animate-in fade-in duration-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">#{idx + 1}</span>
                      <span className="px-2 py-0.5 text-[9px] font-mono font-black bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md uppercase tracking-wider shrink-0">
                        {item.codigoCie10}
                      </span>
                      <span className="text-[11px] text-slate-800 font-extrabold uppercase tracking-tight truncate">
                        {item.descripcion}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDiag(item.id)}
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

        {/* Diagnósticos de Alta Nutricional */}
        <div className="space-y-3 relative">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Alta con Diagnóstico de Nutrición Predictivo</span>
              <span className="text-[10px] text-slate-450 font-medium">Condición antropométrica y metas ponderales de egreso (mínimo 3 letras o CIE-10)</span>
            </div>
            {criterioNutri.trim().length > 0 && (
              <button
                type="button"
                onClick={handleAddManualNutricional}
                className="px-2.5 py-1 text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-105 border border-blue-100 rounded-lg flex items-center gap-0.5 cursor-pointer transition-all active:scale-97 animate-in fade-in zoom-in-95 duration-100"
              >
                <Plus className="w-3 h-3" />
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
              Valoraciones Nutricionales Seleccionadas ({(data ? data.diagnosticosAltaNutricional : altasNutricionales).length})
            </span>
            {(!data && altasNutricionales.length === 0) || (data && data.diagnosticosAltaNutricional.length === 0) ? (
              <div className="bg-slate-50/40 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                <p className="text-[11px] text-slate-450 font-bold">Búsqueda vacía. Ingrese términos de nutrición de egreso.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {/* Mode A: New State */}
                {data && data.diagnosticosAltaNutricional.map((item, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all animate-in fade-in duration-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">#{index + 1}</span>
                      {item.codigo && (
                        <span className="px-2 py-0.5 text-[9px] font-mono font-black bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md uppercase tracking-wider shrink-0">
                          {item.codigo}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-800 font-extrabold uppercase tracking-tight truncate">
                        {item.diagnostico}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveNutriIndex(index)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-all cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Mode B: Backwards compatibility */}
                {!data && altasNutricionales.map((item, index) => {
                  const codeMatch = item.match(/\b(E\d{2}(?:\.\d)?)\b/i);
                  const code = codeMatch ? codeMatch[1].toUpperCase() : null;
                  const desc = codeMatch ? item.replace(/\(CIE-10:\s*[E\d\.]+\)/gi, '').trim() : item;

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
                        onClick={() => handleRemoveNutriIndex(index)}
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

      {/* Under grid Inputs about Exit parameters based on C# Enums / requested controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
        
        {/* CONDICION DE EGRESO (C# ENUM COMPLIANCE) */}
        <div className="space-y-2">
          <label htmlFor="condicionEgreso" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Condición del Paciente al Egreso *
          </label>
          <select
            id="condicionEgreso"
            name="condicionEgreso"
            value={getResolvedCondicionEgreso()}
            onChange={(e) => handleFieldChange('condicionEgreso', e.target.value)}
            className="w-full text-xs font-bold text-slate-800 bg-slate-50/45 border border-slate-200 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white cursor-pointer hover:bg-slate-50/80 transition-colors"
          >
            {Object.entries(CONDICION_EGRESO_MAP).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>

        {/* TIPO DE ALTA (C# ENUM COMPLIANCE) */}
        <div className="space-y-2">
          <label htmlFor="tipoAlta" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Tipo o Causa de Alta *
          </label>
          <select
            id="tipoAlta"
            name="tipoAlta"
            value={getResolvedTipoAlta()}
            onChange={(e) => handleFieldChange('tipoAlta', e.target.value)}
            className="w-full text-xs font-bold text-slate-800 bg-slate-50/45 border border-slate-200 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white cursor-pointer hover:bg-slate-50/80 transition-colors"
          >
            {Object.entries(TIPO_ALTA_MAP).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>

        {/* PRONOSTICO */}
        <div className="space-y-2">
          <label htmlFor="pronostico" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Pronóstico Médico Pediátrico *
          </label>
          <select
            id="pronostico"
            name="pronostico"
            value={getResolvedPronostico()}
            onChange={(e) => handleFieldChange('pronostico', e.target.value)}
            className="w-full text-xs font-bold text-slate-800 bg-slate-50/45 border border-slate-200 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white cursor-pointer hover:bg-slate-50/80 transition-colors"
          >
            <option value="Favorable">Favorable / Excelente respuesta</option>
            <option value="Excelente">Excelente respuesta clínica</option>
            <option value="Reservado">Reservado / Sujeto a evolución</option>
            <option value="Malo">Malo / Pronóstico desfavorable severo</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* UNIFIED EXAMES AUXILIARES O TAREAS PENDIENTES */}
        <div className="space-y-2">
          <label htmlFor="pendientes" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Exámenes Auxiliares o Tareas Pendientes
          </label>
          <textarea
            id="pendientes"
            name="pendientes"
            rows={3}
            value={getFieldVal('pendientes')}
            onChange={(e) => handleFieldChange('pendientes', e.target.value)}
            placeholder="Coloque aquí los exámenes pendientes de resultados o citas programadas que el paciente debe seguir por consultorio externo..."
            className="w-full text-xs text-slate-800 bg-slate-50/45 border border-slate-200 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white transition-all font-semibold placeholder:text-slate-400"
          />
        </div>

        {/* INDICACIONES ALTA Y PLAN AMBULATORIO */}
        <div className="space-y-2">
          <label htmlFor="indicacionesAlta" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Indicaciones de Alta y Plan Ambulatorio Completo *
          </label>
          <textarea
            id="indicacionesAlta"
            name="indicacionesAlta"
            required
            rows={3}
            value={getFieldVal('indicacionesAlta')}
            onChange={(e) => handleFieldChange('indicacionesAlta', e.target.value)}
            className="w-full text-xs text-slate-800 bg-slate-50/45 border border-slate-200 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white transition-all font-semibold"
            placeholder="Prescripciones en casa, dosis de rehidratación oral, signos de alarma educados y fechas de citas de consultorios..."
          />
        </div>
      </div>

      {/* BLOQUE B: CONTROL DE FIRMAS DEL PERSONAL DE SALUD (UX DE CIERRE LEGAL) */}
      <div className="pt-8 border-t border-slate-100 space-y-4">
        <div>
          <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-4.5 h-4.5 text-blue-600" />
            Visados y Responsables Clínicos de Alta (INSN)
          </span>
          <span className="text-[10px] text-slate-400 font-medium block">
            Ingrese los nombres del personal de salud interviniente. Únicamente el Médico Tratante convalidará con Firma Digital certificada PCM.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center select-none">
          
          {/* COLUMN 1: Interno de Medicina */}
          <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-5 text-center space-y-4 relative overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div className="absolute top-0 left-0 right-0 h-1 bg-slate-400" />
            <div className="space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Interno de Medicina
              </span>
              <input
                type="text"
                name="firmaInternoNombre"
                value={data ? data.personalSalud.internoNombre : getFieldVal('firmaInternoNombre')}
                onChange={(e) => handleSignatureNameChange('interno', e.target.value)}
                className="w-full text-center text-xs font-bold text-slate-800 bg-transparent border-b border-slate-200 focus:border-blue-500 hover:border-slate-350 py-1.5 focus:outline-hidden transition-all uppercase tracking-tight"
                placeholder="Nombre completo"
              />
            </div>
            <div className="text-[10px] text-slate-400 font-semibold py-2">
              Registro administrativo
            </div>
          </div>

          {/* COLUMN 2: Médico Residente */}
          <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-5 text-center space-y-4 relative overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div className="absolute top-0 left-0 right-0 h-1 bg-orange-400" />
            <div className="space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Médico Residente Especialista
              </span>
              <input
                type="text"
                name="firmaResidenteNombre"
                value={data ? data.personalSalud.residenteNombre : getFieldVal('firmaResidenteNombre')}
                onChange={(e) => handleSignatureNameChange('residente', e.target.value)}
                className="w-full text-center text-xs font-bold text-slate-800 bg-transparent border-b border-slate-200 focus:border-blue-500 hover:border-slate-350 py-1.5 focus:outline-hidden transition-all uppercase tracking-tight"
                placeholder="Nombre completo"
              />
            </div>
            <div className="text-[10px] text-slate-400 font-semibold py-2">
              Registro de Especialidad
            </div>
          </div>

          {/* COLUMN 3: Médico Tratante */}
          <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-5 text-center space-y-3 relative overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Médico Tratante / Asistente *
              </span>
              <input
                type="text"
                name="firmaTratanteNombre"
                required
                value={data ? data.personalSalud.tratanteNombre : getFieldVal('firmaTratanteNombre')}
                onChange={(e) => handleSignatureNameChange('tratante', e.target.value)}
                className="w-full text-center text-xs font-black text-slate-800 bg-transparent border-b border-b-slate-200 focus:border-blue-500 hover:border-slate-350 py-1.5 mt-2 focus:outline-hidden transition-all uppercase tracking-tight"
                placeholder="Nombre completo"
              />
            </div>

            <div className="flex flex-col items-center gap-2 mt-2">
              {isSigned('tratante') ? (
                <>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-800 border border-emerald-150 uppercase tracking-wider animate-in fade-in duration-120">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Firma Registrada</span>
                  </span>
                  <div className="text-[9px] font-bold text-slate-500 flex flex-col items-center">
                    <span className="text-[8px] text-slate-400 font-mono tracking-widest uppercase">
                      DNI: {signedTratanteDniEffective || 'C# ID: OK'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsTratanteSignedState(false);
                        setSignedTratanteDniState('');
                        if (onTratanteSignToggle) {
                          onTratanteSignToggle(false, '');
                        }
                        if (data && onChange) {
                          const updatedPersonal = { 
                            ...data.personalSalud, 
                            tratanteFirmado: false 
                          };
                          onChange({ ...data, personalSalud: updatedPersonal });
                        }
                      }}
                      className="text-[9px] text-rose-500 hover:underline mt-1 font-extrabold cursor-pointer"
                    >
                      Remover Firma
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black bg-amber-50 text-amber-800 border border-amber-200 uppercase tracking-wider">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    <span>Pendiente de Firma Digital</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nombre = data ? data.personalSalud.tratanteNombre : getFieldVal('firmaTratanteNombre');
                      if (!nombre || !nombre.trim()) {
                        alert('Por favor ingrese el nombre del Médico Tratante antes de proceder con la firma digital.');
                        return;
                      }
                      setIsSignModalOpen(true);
                    }}
                    className="mt-1 px-3 py-1.5 text-[10px] font-black bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Fingerprint className="w-3.5 h-3.5" />
                    <span>Firmar Digitalmente</span>
                  </button>
                </>
              )}
              <span className="text-[8px] text-slate-400 font-mono tracking-widest uppercase">HASH: PCM-AS-492190</span>
            </div>
          </div>

        </div>
      </div>

      {/* FIRMA DIGITAL MODAL OVERLAY */}
      {isSignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsSignModalOpen(false)}
          />
          
          {/* Modal Container */}
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-10 flex flex-col text-left">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider">Firma Digital PCM</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Convalidación de Egreso INSN</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsSignModalOpen(false);
                  setDni('');
                  setPassword('');
                  setDniError('');
                  setPasswordError('');
                }}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                Para convalidar legalmente la Epicrisis de alta y autorizar el egreso sistemático del paciente, ingrese sus credenciales únicas de personal de salud del INSN (Sellado PCM).
              </p>

              {/* Name (ReadOnly for preview comfort) */}
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">
                  Médico Firmante
                </label>
                <input
                  type="text"
                  readOnly
                  value={data ? data.personalSalud.tratanteNombre : getFieldVal('firmaTratanteNombre')}
                  className="w-full text-xs font-bold text-slate-700 bg-slate-50 border border-slate-150 rounded-xl px-3 py-2.5 focus:outline-hidden"
                />
              </div>

              {/* DNI */}
              <div>
                <label htmlFor="modalDni" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">
                  DNI del Médico *
                </label>
                <input
                  type="text"
                  id="modalDni"
                  maxLength={8}
                  placeholder="Ingrese DNI de 8 dígitos"
                  value={dni}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setDni(value);
                    if (value.length === 8) {
                      setDniError('');
                    }
                  }}
                  className={`w-full text-xs font-bold text-slate-800 bg-slate-50 border ${dniError ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-blue-200'} rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-hidden focus:ring-1.5 transition-all`}
                />
                {dniError && (
                  <span className="text-[10px] text-rose-500 font-bold block mt-1">{dniError}</span>
                )}
              </div>

              {/* Contraseña */}
              <div>
                <label htmlFor="modalPassword" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">
                  Clave de Firma Digital *
                </label>
                <input
                  type="password"
                  id="modalPassword"
                  placeholder="Ingrese clave de sellado electrónico"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (e.target.value) {
                      setPasswordError('');
                    }
                  }}
                  className={`w-full text-xs font-bold text-slate-800 bg-slate-50 border ${passwordError ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-blue-200'} rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-hidden focus:ring-1.5 transition-all`}
                />
                {passwordError && (
                  <span className="text-[10px] text-rose-500 font-bold block mt-1">{passwordError}</span>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 p-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsSignModalOpen(false);
                  setDni('');
                  setPassword('');
                  setDniError('');
                  setPasswordError('');
                }}
                className="px-4 py-2 text-xs font-bold text-slate-550 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  // Validate inputs
                  let hasError = false;
                  if (dni.length !== 8) {
                    setDniError('El DNI debe tener exactamente 8 dígitos.');
                    hasError = true;
                  }
                  if (!password) {
                    setPasswordError('La contraseña es requerida para convalidación PCM.');
                    hasError = true;
                  }
                  if (hasError) return;

                  // Success simulation
                  setIsTratanteSignedState(true);
                  setSignedTratanteDniState(dni);
                  setIsSignModalOpen(false);

                  if (onTratanteSignToggle) {
                    onTratanteSignToggle(true, dni);
                  }
                  
                  // Call change prop if in data mode
                  if (data && onChange) {
                    const updatedPersonal = { 
                      ...data.personalSalud, 
                      tratanteFirmado: true 
                    };
                    onChange({ ...data, personalSalud: updatedPersonal });
                  }
                }}
                className="px-5 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Autorizar Firma</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}


