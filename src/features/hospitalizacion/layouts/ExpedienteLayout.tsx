import React from 'react';
import { useParams, Outlet, NavLink, Link } from 'react-router-dom';
import { useHistoriaClinica } from '../hooks/useHospitalizados';
import { 
  ArrowLeft, 
  User, 
  Clock, 
  Bed, 
  ShieldCheck, 
  Activity, 
  FileText, 
  CornerUpRight, 
  HeartHandshake,
  AlertCircle
} from 'lucide-react';

export function ExpedienteLayout() {
  const { numeroHistoria } = useParams<{ numeroHistoria: string }>();
  const { data, isLoading, isError, isFetching } = useHistoriaClinica(numeroHistoria);

  const getInitials = (name?: string) => {
    if (!name) return 'HC';
    return name
      .split(' ')
      .filter((n) => n.length > 0)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('');
  };

  return (
    <div className="flex flex-col h-full w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300 gap-6">
      
      {/* Back to Censo & Sync Status Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/hospitalizados/activos"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Regresar al Censo Médico</span>
        </Link>

        {isFetching && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100 animate-pulse">
            <Activity className="w-3 h-3 text-blue-500 animate-spin" />
            <span>Sincronizando con INSN...</span>
          </span>
        )}
      </div>

      {/* Patient Header Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 relative overflow-hidden">
        {/* Subtle decorative clinical pattern bar on top of card */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-hospital-blue to-blue-600" />
        
        {isError && !data ? (
          <div className="flex items-center gap-3 text-rose-600 bg-rose-50/50 p-4 rounded-xl border border-rose-100">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-xs font-extrabold">Error al recuperar datos históricos de la historia clínica.</p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              {/* Profile Avatar with Initials */}
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center font-black text-slate-700 text-lg sm:text-xl shrink-0 shadow-2xs">
                {isLoading && !data ? (
                  <Activity className="w-6 h-6 text-slate-300 animate-spin" />
                ) : (
                  getInitials(data?.paciente?.nombreCompleto)
                )}
              </div>

              {/* Patient Core details */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                    {data?.paciente?.nombreCompleto || 'Cargando paciente...'}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100/60 font-mono">
                    HC-{numeroHistoria}
                  </span>
                </div>
                
                <div className="flex flex-wrap items-center text-xs text-slate-500 font-medium gap-y-1 gap-x-4">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{data?.paciente?.edadTexto || 'Unidad Neonatal u Pediátrica'}</span>
                  </span>
                  {data?.paciente?.sexo && (
                    <span className="flex items-center gap-1.5 before:content-['•'] before:text-slate-350 before:mr-0.5">
                      <span>Sexo: <strong className="font-extrabold text-slate-700">{data.paciente.sexo}</strong></span>
                    </span>
                  )}
                  {data?.paciente?.numeroDocumento && (
                    <span className="flex items-center gap-1.5 before:content-['•'] before:text-slate-350 before:mr-0.5 font-mono">
                      <span>DNI: {data.paciente.numeroDocumento}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Inpatient location metrics inside layout header */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 select-none">
              <div className="bg-slate-50 border border-slate-100/80 px-4 py-2.5 rounded-xl text-left sm:text-center min-w-[120px]">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Atención Activa</span>
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Hospitalización</span>
                </span>
              </div>
              
              <div className="bg-slate-50 border border-slate-100/80 px-4 py-2.5 rounded-xl text-left sm:text-center min-w-[120px]">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Seguro Clínico</span>
                <span className="text-xs font-black text-slate-800 mt-1 block">
                  {data?.paciente?.tipoPaciente || 'Convenio SIS/Sujeto'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs based on URL */}
      <div className="border-b border-slate-150">
        <ul className="flex flex-wrap -mb-px text-xs sm:text-sm font-bold text-center text-slate-500">
          <li className="mr-2">
            <NavLink
              to="epicrisis"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-4 py-3 border-b-2 rounded-t-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'border-blue-600 text-blue-650 font-black'
                    : 'border-transparent hover:text-slate-700 hover:border-slate-300'
                }`
              }
            >
              <FileText className="w-4 h-4" />
              <span>Epicrisis Médica</span>
            </NavLink>
          </li>
          <li className="mr-2">
            <NavLink
              to="informe-alta"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-4 py-3 border-b-2 rounded-t-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'border-blue-600 text-blue-650 font-black'
                    : 'border-transparent hover:text-slate-700 hover:border-slate-300'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Informe de Alta</span>
            </NavLink>
          </li>
          <li className="mr-2">
            <NavLink
              to="contrarreferencia"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-4 py-3 border-b-2 rounded-t-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'border-blue-600 text-blue-650 font-black'
                    : 'border-transparent hover:text-slate-700 hover:border-slate-300'
                }`
              }
            >
              <CornerUpRight className="w-4 h-4" />
              <span>Contrarreferencia</span>
            </NavLink>
          </li>
        </ul>
      </div>

      {/* Children Tab Content Rendered via Outlet */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-200">
        <Outlet context={{ 
          paciente: data?.paciente, 
          episodiosClinicos: data?.episodiosClinicos, 
          episodioAtencionId: data?.episodioAtencionId,
          episodioClinicoId: data?.episodioClinicoId,
          isLoading, 
          isError, 
          isFetching 
        }} />
      </div>

    </div>
  );
}
