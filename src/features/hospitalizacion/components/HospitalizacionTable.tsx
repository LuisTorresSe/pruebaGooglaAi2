import React, { useState } from 'react';
import { CensoHospitalarioDto } from '../types';
import { FileText, MoreVertical, HeartPulse, Eye, ClipboardMinus, Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  data?: CensoHospitalarioDto[];
  isLoading: boolean;
}

const getServiceColor = (servicio?: string) => {
  const s = (servicio || '').trim().toLowerCase();
  if (s.includes('uci') || s.includes('crítico') || s.includes('trauma')) {
    return 'bg-red-500';
  }
  if (s.includes('pediat') || s.includes('lactante')) {
    return 'bg-hospital-purple';
  }
  if (s.includes('emergenc')) {
    return 'bg-hospital-magenta';
  }
  if (s.includes('cirug')) {
    return 'bg-hospital-yellow';
  }
  return 'bg-hospital-blue';
};

const formatDateTime = (dateStr?: string | null) => {
  if (!dateStr) return 'No especificado';
  try {
    return new Intl.DateTimeFormat('es-PE', {
      dateStyle: 'medium',
      timeStyle: 'short',
      hour12: true,
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
};

export const HospitalizacionTable = ({ data, isLoading }: Props) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const totalPages = Math.ceil((data?.length || 0) / itemsPerPage);
  const [pageInput, setPageInput] = useState(currentPage.toString());

  // Sync page input field state when currentPage changes
  React.useEffect(() => {
    setPageInput(currentPage.toString());
  }, [currentPage]);

  // Handle case where filters change and currentPage is out of bounds
  React.useEffect(() => {
    if (currentPage > (totalPages || 1)) {
      setCurrentPage(totalPages || 1);
    }
  }, [totalPages, currentPage]);

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Only allow digits
    if (val === '' || /^\d+$/.test(val)) {
      setPageInput(val);
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
        setCurrentPage(parsed);
      }
    }
  };

  const handlePageInputBlur = () => {
    const parsed = parseInt(pageInput, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > totalPages) {
      setPageInput(currentPage.toString());
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24 px-4 bg-white rounded-2xl border border-slate-100 mt-4 shadow-xs">
        <div className="flex flex-col items-center">
          <div className="relative flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-100 border-t-hospital-blue" />
            <HeartPulse className="w-5 h-5 text-hospital-blue absolute animate-pulse" />
          </div>
          <p className="text-slate-500 font-bold text-sm">Cargando base de datos clínica...</p>
          <p className="text-xs text-slate-400 mt-1">Conectando con servidores del INSN</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex justify-center items-center py-20 px-4 bg-white rounded-2xl border border-slate-100 mt-4 shadow-xs">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mb-4">
            <FileText className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-slate-955 font-extrabold text-sm mb-1">No se encontraron pacientes en el censo actual</h3>
          <p className="text-slate-400 text-xs max-w-sm">
            Ningún paciente hospitalizado coincide con el criterio ingresado o no hay pacientes admitidos en este momento.
          </p>
        </div>
      </div>
    );
  }

  // Calculate safe paginated subset of the patients list
  const activePage = Math.min(currentPage, totalPages || 1);
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedData = data.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="mt-4 bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden animate-in fade-in duration-300">
      <div className="overflow-x-auto">
        <table className="min-w-[1250px] w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/75">
            <tr>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">
                Paciente
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">
                Historia / Edad
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">
                Ubicación
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">
                Ingreso
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">
                Estado / Seguro
              </th>
              <th scope="col" className="relative px-6 py-4">
                <span className="sr-only">Gestionar</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {paginatedData.map((paciente) => (
              <tr key={paciente.pacienteId} className="hover:bg-slate-50/40 transition-colors group">
                {/* Paciente */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-slate-800 tracking-tight group-hover:text-hospital-blue transition-colors">
                    {paciente.nombreCompleto}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    ID: {paciente.pacienteId}
                  </div>
                </td>
                
                {/* Historia / Edad */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <Link 
                    to={`/historias-clinicas/${paciente.historiaClinica}`}
                    className="text-sm font-extrabold text-hospital-blue hover:text-hospital-blue-dark font-mono tracking-tight bg-hospital-blue/5 hover:bg-hospital-blue/10 px-2.5 py-1 rounded-lg border border-hospital-blue/10 transition-all cursor-pointer inline-block"
                    title="Ver Historia Clínica Completa"
                  >
                    HC-{paciente.historiaClinica}
                  </Link>
                  <div className="text-xs text-slate-500 font-medium mt-1">
                    {paciente.edadTexto}
                  </div>
                </td>
                
                {/* Ubicación (servicioActual + numeroCama) */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full animate-pulse shrink-0 ${getServiceColor(paciente.servicioActual)}`} />
                    <span className="tracking-tight">{paciente.servicioActual}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-semibold flex items-center gap-1 mt-1 pl-4.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-450" />
                    <span>Cama: {paciente.numeroCama ? paciente.numeroCama : 'Sin cama asignada'}</span>
                  </div>
                </td>
                
                {/* Ingreso */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{formatDateTime(paciente.fechaHoraIngreso)}</span>
                  </div>
                </td>
                
                {/* Estado / Seguro */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2.5 py-1 inline-flex text-xs leading-none font-bold rounded-lg border ${
                    paciente.tipoPaciente.toUpperCase().includes('SIS') 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100 shadow-2xs' 
                      : paciente.tipoPaciente.toUpperCase().includes('ESSALUD')
                      ? 'bg-blue-50 text-blue-700 border-blue-100 shadow-2xs'
                      : 'bg-hospital-purple/10 text-hospital-purple border-hospital-purple/15'
                  }`}>
                    {paciente.tipoPaciente}
                  </span>
                </td>
                
                {/* Gestión / Acciones */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium relative">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* Quick navigation actions */}
                    <Link 
                      to={`/historias-clinicas/${paciente.historiaClinica}`}
                      className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-hospital-blue bg-hospital-blue/5 hover:bg-hospital-blue hover:text-white px-2.5 py-1.5 rounded-lg transition-all border border-hospital-blue/10"
                      title="Ver Expediente Completo"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Expediente</span>
                    </Link>
                    
                    <button 
                      onClick={() => setActiveMenu(activeMenu === paciente.pacienteId ? null : paciente.pacienteId)}
                      className="text-slate-400 hover:text-slate-700 transition-colors p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                      title="Opciones"
                    >
                      <MoreVertical className="w-4.5 h-4.5" />
                    </button>
                    
                    {/* Action menu dropdown popup */}
                    {activeMenu === paciente.pacienteId && (
                      <>
                        <div className="fixed inset-0 z-30" onClick={() => setActiveMenu(null)} />
                        <div className="absolute right-6 top-10 w-52 bg-white border border-slate-100 shadow-xl rounded-xl py-1.5 z-40 text-left animate-in fade-in slide-in-from-top-2 duration-150">
                          <Link 
                            to={`/historias-clinicas/${paciente.historiaClinica}`}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-hospital-blue transition-colors"
                            onClick={() => setActiveMenu(null)}
                          >
                            <Eye className="w-4.5 h-4.5 text-slate-450" />
                            <span>Ver Expediente Clínico</span>
                          </Link>
                          <div className="border-t border-slate-100 my-1" />
                          <button 
                            disabled
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-400 bg-slate-50/30 cursor-not-allowed opacity-80"
                          >
                            <ClipboardMinus className="w-4.5 h-4.5 text-slate-350" />
                            <span>Registrar Evolución</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination controls below the table */}
      {totalPages > 1 && (
        <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-slate-100/80">
          <div className="flex-1 flex items-center justify-between">
            {/* Show items count for larger displays */}
            <div className="hidden sm:block">
              <p className="text-xs text-slate-500 font-semibold">
                Mostrando <span className="font-bold text-slate-800">{startIndex + 1}</span> a <span className="font-bold text-slate-800">{Math.min(startIndex + itemsPerPage, data.length)}</span> de <span className="font-bold text-slate-800">{data.length}</span> pacientes
              </p>
            </div>
            
            {/* Super tidy pagination controls */}
            <div className="flex items-center gap-2 mx-auto sm:mx-0">
              {/* Anterior arrow */}
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={activePage === 1}
                className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer ${activePage === 1 ? 'opacity-40 pointer-events-none' : ''}`}
                title="Página Anterior"
              >
                <span className="sr-only">Anterior</span>
                <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Dynamic Page input component in the middle */}
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50/75 px-3 py-1.5 border border-slate-150 rounded-xl relative">
                <span className="text-slate-400">Pág.</span>
                <input
                  type="text"
                  pattern="[0-9]*"
                  value={pageInput}
                  onChange={handlePageInputChange}
                  onBlur={handlePageInputBlur}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  className="w-10 text-center font-extrabold text-slate-800 bg-white border border-slate-200 rounded-lg py-0.5 focus:outline-hidden focus:ring-2 focus:ring-hospital-blue focus:border-transparent font-mono text-sm shadow-2xs"
                  title="Escriba el número de página para navegar"
                />
                <span className="text-slate-400">de</span>
                <span className="font-extrabold text-slate-700 font-mono text-sm">{totalPages}</span>
              </div>

              {/* Siguiente arrow */}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={activePage === totalPages}
                className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer ${activePage === totalPages ? 'opacity-40 pointer-events-none' : ''}`}
                title="Página Siguiente"
              >
                <span className="sr-only">Siguiente</span>
                <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
