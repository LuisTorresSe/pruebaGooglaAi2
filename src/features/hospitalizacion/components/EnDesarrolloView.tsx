import React from 'react';
import { ShieldAlert, Activity, HeartPulse } from 'lucide-react';

interface Props {
  title: string;
}

export function EnDesarrolloView({ title }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[450px] p-8 text-center bg-white rounded-2xl border border-slate-100 shadow-2xs animate-in fade-in duration-300">
      <div className="h-14 w-14 rounded-full bg-blue-50/80 border border-blue-100 flex items-center justify-center text-hospital-blue mb-4">
        <HeartPulse className="w-6 h-6 animate-pulse text-blue-650" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">{title}</h2>
      <p className="text-slate-500 max-w-sm text-sm leading-relaxed">
        Este sub-módulo clínico se encuentra en proceso de validación e integración con el backend de historias del Instituto Nacional de Salud del Niño (INSN) Sede Breña.
      </p>
      <div className="mt-5 flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-100/80">
        <Activity className="w-3.5 h-3.5 text-amber-500" />
        <span>Próxima actualización en fase beta</span>
      </div>
    </div>
  );
}
