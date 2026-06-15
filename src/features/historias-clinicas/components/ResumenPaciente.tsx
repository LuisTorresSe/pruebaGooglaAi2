import React from 'react';
import { PacienteDetalleDto } from '../types';
import { User, FileText, Calendar, Shield, Activity } from 'lucide-react';

interface Props {
  paciente: PacienteDetalleDto;
}

export const ResumenPaciente = ({ paciente }: Props) => {
  return (
    <div id="resumen-paciente-card" className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 md:p-8 relative overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
      {/* Visual background subtle ornament */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-hospital-blue/5 to-transparent rounded-bl-full pointer-events-none" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-hospital-blue/10 text-hospital-blue border border-hospital-blue/10">
              <Activity className="w-3.5 h-3.5" />
              {paciente.tipoPaciente}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200/50">
              {paciente.sexo}
            </span>
            {paciente.numeroSis && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-2xs">
                <Shield className="w-3.5 h-3.5" />
                SIS: {paciente.numeroSis}
              </span>
            )}
          </div>
          
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            {paciente.nombreCompleto}
          </h2>
        </div>

        {/* Right side primary identifiers */}
        <div className="flex flex-wrap md:flex-nowrap gap-3 shrink-0">
          <div className="bg-slate-50 border border-slate-150 px-4 py-2.5 rounded-xl min-w-[120px]">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
              H. Clínica
            </span>
            <span className="text-base font-extrabold text-slate-800 font-mono tracking-tight">
              {paciente.historiaClinica}
            </span>
          </div>
          
          <div className="bg-slate-50 border border-slate-150 px-4 py-2.5 rounded-xl min-w-[120px]">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
              Doc. Identidad
            </span>
            <span className="text-base font-extrabold text-slate-800 font-mono tracking-tight">
              {paciente.numeroDocumento}
            </span>
          </div>
        </div>
      </div>

      {/* Pediatric quick clinical context */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-hospital-purple/10 text-hospital-purple rounded-xl border border-hospital-purple/10 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
              Edad Pediátrica Exacta
            </span>
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              {paciente.edadTexto}
            </span>
            <span className="block text-xs text-slate-500 font-semibold mt-1">
              Nacimiento: {new Date(paciente.fechaNacimiento).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' })}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-hospital-blue/10 text-hospital-blue rounded-xl border border-hospital-blue/10 shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">
              Registro Clínico
            </span>
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              ID: {paciente.pacienteId}
            </span>
            <span className="block text-xs text-slate-500 font-semibold mt-1">
              Historial del Hospital del Niño (INSN)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
