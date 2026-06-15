import React from 'react';
import { Users, CheckCircle } from 'lucide-react';
import { EpicrisisFormData } from '../types';

interface SeccionPersonalSaludProps {
  formData: EpicrisisFormData;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function SeccionPersonalSalud({
  formData,
  handleInputChange,
}: SeccionPersonalSaludProps) {
  return (
    <div id="seccion-7" className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Users className="w-5 h-5 text-blue-600" />
        <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">Responsables Clínicos de Alta y Visados de Autoridad</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center select-none">
        
        {/* Interno de Medicina */}
        <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-slate-400" />
          <div>
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Interno de Medicina</span>
            <input
              type="text"
              name="firmaInternoNombre"
              value={formData.firmaInternoNombre}
              onChange={handleInputChange}
              className="w-full text-center text-xs font-black text-slate-800 bg-transparent border-b border-slate-200 focus:outline-hidden focus:border-blue-500 py-1 mt-2"
              placeholder="Nombre completo del interno"
            />
          </div>

          <div className="flex flex-col items-center gap-1 mt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-100">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Firma Digital PCM Activa</span>
            </span>
            <span className="text-[9px] text-slate-400 font-mono">HASH: IN-882194</span>
          </div>
        </div>

        {/* Médico Residente */}
        <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-orange-400" />
          <div>
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Médico Residente Especialista</span>
            <input
              type="text"
              name="firmaResidenteNombre"
              value={formData.firmaResidenteNombre}
              onChange={handleInputChange}
              className="w-full text-center text-xs font-black text-slate-800 bg-transparent border-b border-slate-200 focus:outline-hidden focus:border-blue-500 py-1 mt-2"
              placeholder="Nombre completo del residente"
            />
          </div>

          <div className="flex flex-col items-center gap-1 mt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-100">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Firma Digital PCM Activa</span>
            </span>
            <span className="text-[9px] text-slate-400 font-mono">HASH: R2-491024</span>
          </div>
        </div>

        {/* Médico Tratante Asistente */}
        <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
          <div>
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider font-sans">Médico Tratante / Asistente Responsable</span>
            <input
              type="text"
              name="firmaTratanteNombre"
              value={formData.firmaTratanteNombre}
              onChange={handleInputChange}
              className="w-full text-center text-xs font-black text-slate-800 bg-transparent border-b border-slate-200 focus:outline-hidden focus:border-blue-500 py-1 mt-2 font-mono"
              placeholder="Nombre completo del médico"
            />
          </div>

          <div className="flex flex-col items-center gap-1 mt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-blue-50 text-blue-800 border border-blue-150">
              <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>Visado PCM de Alta Clínico</span>
            </span>
            <span className="text-[9px] text-slate-400 font-mono">Corte Sello: AS-49219</span>
          </div>
        </div>
      </div>
    </div>
  );
}
