import React from 'react';
import { EpisodioClinicoDetalleDto } from '../types';
import { FileText, Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  episodios: EpisodioClinicoDetalleDto[];
}

const formatDateTime = (dateStr: string) => {
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: true,
  }).format(new Date(dateStr));
};

export const TimelineEpisodios = ({ episodios }: Props) => {
  // Sort episodes by fechaYHoraInicio descending (most recent first)
  const sortedEpisodios = [...episodios].sort((a, b) => {
    return new Date(b.fechaYHoraInicio).getTime() - new Date(a.fechaYHoraInicio).getTime();
  });

  if (sortedEpisodios.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-xs">
        <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <FileText className="w-6 h-6 text-slate-350" />
        </div>
        <h4 className="text-slate-850 font-bold text-sm mb-1">Sin episodios registrados</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          No se registran estadías médicas ni episodios clínicos activos o históricos para este paciente.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs animate-in fade-in duration-300">
      <div className="flex items-center gap-2 mb-6">
        <span className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
          <Clock className="w-4.5 h-4.5" />
        </span>
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight font-display">
            Línea de Tiempo de Episodios
          </h3>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
            Histórico detallado del menor
          </p>
        </div>
      </div>

      <div className="relative pl-6 border-l-2 border-slate-100 space-y-8 ml-3 py-1">
        {sortedEpisodios.map((episodio, idx) => {
          const isOpen = episodio.estado.toLowerCase() === 'abierto' || !episodio.fechaYHoraCierre;
          
          return (
            <div key={episodio.episodioClinicoId} className="relative group">
              {/* Timeline dot */}
              <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white ring-4 ring-white ${
                isOpen 
                  ? 'bg-emerald-500 text-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' 
                  : 'bg-slate-300 text-slate-400'
              }`}>
                {isOpen ? (
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                ) : null}
                <span className={`h-2.5 w-2.5 rounded-full ${isOpen ? 'bg-emerald-500' : 'bg-slate-400'}`} />
              </span>

              {/* Episode card representation */}
              <div className="bg-slate-50/50 hover:bg-slate-50 border border-slate-100/80 rounded-2xl p-4 md:p-5 transition-all duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                      Hospitalización activa / Episodio
                    </span>
                    <h4 className="text-sm font-bold text-slate-800 flex flex-wrap items-center gap-1.5">
                      <span>Episodio de Hospitalización</span>
                      <span className="text-xs font-semibold text-slate-450 font-mono">
                        ({episodio.episodioClinicoId})
                      </span>
                    </h4>
                  </div>
                  
                  {/* Badge */}
                  <span className={`self-start sm:self-auto px-2.5 py-1 text-xs font-bold rounded-lg border leading-none shrink-0 ${
                    isOpen
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100 shadow-2xs'
                      : 'bg-slate-100 text-slate-500 border-slate-200/50'
                  }`}>
                    {isOpen ? (
                      <span className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-emerald-600 animate-pulse" />
                        Paciente Admisión
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-slate-400" />
                        Alta Autorizada
                      </span>
                    )}
                  </span>
                </div>

                {/* Entry and closing details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-3 text-slate-600 bg-white border border-slate-100 px-3.5 py-2 rounded-xl">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">
                        F. Ingreso / Inicio
                      </span>
                      <span className="text-slate-700 font-bold">
                        {formatDateTime(episodio.fechaYHoraInicio)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-slate-600 bg-white border border-slate-100 px-3.5 py-2 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">
                        F. Cierre o Alta
                      </span>
                      <span className={`font-bold ${episodio.fechaYHoraCierre ? 'text-slate-700' : 'text-slate-450 italic'}`}>
                        {episodio.fechaYHoraCierre ? formatDateTime(episodio.fechaYHoraCierre) : 'Estancia en curso (Sin alta)'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
