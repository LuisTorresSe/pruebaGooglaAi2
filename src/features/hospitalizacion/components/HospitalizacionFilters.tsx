import React, { useState } from 'react';
import { Search, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { SearchType, HospitalizacionQueryParams } from '../types';

interface Props {
  onSearch: (params: HospitalizacionQueryParams) => void;
  initialParams?: HospitalizacionQueryParams;
}

export const HospitalizacionFilters = ({ onSearch, initialParams }: Props) => {
  // Determine initial state based on initialParams props, if any
  const getInitialSearchState = (): { type: SearchType; value: string } => {
    if (initialParams) {
      if (initialParams.Dni) return { type: 'dni', value: initialParams.Dni };
      if (initialParams.HistoriaClinica) return { type: 'historiaClinica', value: initialParams.HistoriaClinica };
      if (initialParams.NombreCompleto) return { type: 'nombreCompleto', value: initialParams.NombreCompleto };
    }
    return { type: 'nombreCompleto', value: '' };
  };

  const initialState = getInitialSearchState();
  const [searchType, setSearchType] = useState<SearchType>(initialState.type);
  const [inputValue, setInputValue] = useState<string>(initialState.value);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    const trimmed = inputValue.trim();
    if (!trimmed) {
      onSearch({});
      return;
    }

    const params: HospitalizacionQueryParams = {};
    if (searchType === 'dni') {
      params.Dni = trimmed;
    } else if (searchType === 'historiaClinica') {
      params.HistoriaClinica = trimmed;
    } else if (searchType === 'nombreCompleto') {
      params.NombreCompleto = trimmed;
    }

    onSearch(params);
  };

  const handleReset = () => {
    setInputValue('');
    onSearch({});
  };

  const hasActiveFilters = inputValue.trim() !== '';

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-3 mb-2 animate-in fade-in duration-200">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 items-center">
        {/* Sliders Icon Label */}
        <div className="hidden lg:flex items-center gap-2 text-slate-400 pl-1">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold uppercase tracking-wider">Filtros</span>
        </div>
        
        {/* Dropdown Select Selector */}
        <div className="relative w-full md:w-56 shrink-0">
          <select 
            value={searchType}
            onChange={(e) => setSearchType(e.target.value as SearchType)}
            className="w-full pl-3.5 pr-8 py-2.5 text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-hospital-blue focus:border-transparent transition-all outline-hidden cursor-pointer appearance-none"
          >
            <option value="nombreCompleto">Nombre / Apellido</option>
            <option value="historiaClinica">Historia Clínica</option>
            <option value="dni">Documento (DNI)</option>
          </select>
          {/* Custom chevron indicator */}
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        
        {/* Search input field with embedded reset */}
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
            <Search className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="block w-full pl-10.5 pr-10 py-2.5 border border-slate-250 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:border-transparent focus:ring-hospital-blue text-xs font-bold transition duration-200 ease-in-out"
            placeholder={
              searchType === 'nombreCompleto' 
                ? "Buscar por nombres o apellidos del menor..." 
                : searchType === 'historiaClinica' 
                ? "Buscar por número de historia clínica (ej. HC-38291)..." 
                : "Buscar por número de DNI del paciente..."
            }
          />
          {inputValue && (
            <button 
              type="button"
              onClick={handleReset}
              className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              title="Borrar término"
            >
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        
        {/* Action button grouping */}
        <div className="flex items-center gap-2 w-full md:w-auto self-stretch md:self-auto shrink-0">
          <button 
            type="submit"
            className="flex-1 md:flex-initial bg-hospital-blue hover:bg-hospital-blue-dark text-white px-6 py-2.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer active:scale-98 text-center"
          >
            Buscar
          </button>
          
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              title="Restablecer filtros"
            >
              <RotateCcw className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
      </form>
      
      {/* Light indicator bar of active params */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 px-1 text-xs text-slate-400 font-semibold animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="w-1.5 h-1.5 rounded-full bg-hospital-blue animate-ping" />
          <span>Filtro activo:</span>
          <span className="bg-hospital-blue/10 text-hospital-blue font-bold px-2 py-0.5 rounded-sm">
            {searchType === 'nombreCompleto' ? 'Nombre' : searchType === 'historiaClinica' ? 'Historia clínica' : 'DNI'} = "{inputValue}"
          </span>
          <button 
            type="button"
            onClick={handleReset}
            className="text-hospital-magenta hover:underline ml-1 font-bold cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
};
