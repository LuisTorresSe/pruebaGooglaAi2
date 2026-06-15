import React, { useEffect } from 'react';
import { MapPin, Clock, Plus, Trash, Calendar } from 'lucide-react';
import { FiliacionTiemposData, TrasladoServicio } from '../types';

interface SeccionFiliacionTiemposProps {
  data: FiliacionTiemposData;
  onChange: (updatedData: FiliacionTiemposData) => void;
}

export function SeccionFiliacionTiempos({
  data,
  onChange,
}: SeccionFiliacionTiemposProps) {
  
  // useEffect de Cómputo Automatizado
  useEffect(() => {
    if (!data.fechaIngresoInsn || !data.fechaAlta) return;
    const date1 = new Date(data.fechaIngresoInsn).getTime();
    const date2 = new Date(data.fechaAlta).getTime();
    if (isNaN(date1) || isNaN(date2)) return;
    const diff = date2 - date1;
    const computedDays = Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    if (computedDays !== data.estadiaTotalDias) {
      onChange({
        ...data,
        estadiaTotalDias: computedDays,
      });
    }
  }, [data.fechaIngresoInsn, data.fechaAlta, data.estadiaTotalDias, onChange]);

  // handleFieldChange
  const handleFieldChange = (field: keyof FiliacionTiemposData, value: any) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  // handleServiceChange
  const handleServiceChange = (index: number, field: keyof TrasladoServicio, value: string) => {
    const updatedServicios = data.historialServicios.map((srv, idx) => {
      if (idx === index) {
        return { ...srv, [field]: value };
      }
      return srv;
    });
    onChange({
      ...data,
      historialServicios: updatedServicios,
    });
  };

  // handleAddService
  const handleAddService = () => {
    onChange({
      ...data,
      historialServicios: [
        ...data.historialServicios,
        {
          servicio: '',
          fechaIngresoServicio: new Date().toISOString().split('T')[0],
          horaIngresoServicio: new Date().toTimeString().slice(0, 5),
        },
      ],
    });
  };

  // handleRemoveService
  const handleRemoveService = (index: number) => {
    onChange({
      ...data,
      historialServicios: data.historialServicios.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div id="seccion-1" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      
      {/* Title block */}
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Calendar className="w-5 h-5 text-blue-600" />
        <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">Filiación, Procedencia y Tiempos de Internamiento</h4>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Procedencia & General dates */}
        <div className="lg:col-span-2 space-y-5">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Procedimiento de Origen */}
            <div className="space-y-2">
              <label htmlFor="procedencia" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Procedencia *
              </label>
              <div className="relative">
                <MapPin className="text-slate-400 absolute left-3.5 top-3.5 w-4 h-4" />
                <input
                  type="text"
                  id="procedencia"
                  name="procedencia"
                  required
                  placeholder="Ej: Hospital de Huacho / Domicilio"
                  value={data.procedencia}
                  onChange={(e) => handleFieldChange('procedencia', e.target.value)}
                  className="w-full text-sm text-slate-800 bg-slate-50/55 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Hora de Procedencia */}
            <div className="space-y-2">
              <label htmlFor="horaProcedencia" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Hora de Origen *
              </label>
              <div className="relative">
                <Clock className="text-slate-400 absolute left-3.5 top-3.5 w-4 h-4" />
                <input
                  type="time"
                  id="horaProcedencia"
                  name="horaProcedencia"
                  required
                  value={data.horaProcedencia}
                  onChange={(e) => handleFieldChange('horaProcedencia', e.target.value)}
                  className="w-full text-sm text-slate-800 bg-slate-50/55 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white cursor-pointer transition-all"
                />
              </div>
            </div>

            {/* Fecha Ingreso General INSN */}
            <div className="space-y-2">
              <label htmlFor="fechaIngresoInsn" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Fecha de Ingreso de Urgencia INSN *
              </label>
              <input
                type="date"
                id="fechaIngresoInsn"
                required
                value={data.fechaIngresoInsn}
                onChange={(e) => handleFieldChange('fechaIngresoInsn', e.target.value)}
                className="w-full text-sm text-slate-800 bg-slate-50/55 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white cursor-pointer transition-all"
              />
            </div>

            {/* Hora Ingreso General INSN */}
            <div className="space-y-2">
              <label htmlFor="horaIngresoInsn" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Hora de Ingreso General *
              </label>
              <input
                type="time"
                id="horaIngresoInsn"
                required
                value={data.horaIngresoInsn}
                onChange={(e) => handleFieldChange('horaIngresoInsn', e.target.value)}
                className="w-full text-sm text-slate-800 bg-slate-50/55 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white cursor-pointer transition-all"
              />
            </div>

          </div>

          {/* Timeline Vertical Title */}
          <div className="pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <div>
                <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">Servicios Clínicos Transitados</span>
                <span className="text-[10px] text-slate-400 font-medium">Historial secuencial de internamiento y traslados internos de sala</span>
              </div>
              <button
                type="button"
                onClick={handleAddService}
                className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-105 active:scale-97 border border-blue-100 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir Traslado</span>
              </button>
            </div>

            {/* Vertical timeline relative outer container */}
            <div className="relative pl-8 space-y-6 before:absolute before:left-3.5 before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-slate-200">
              
              {data.historialServicios.map((item, index) => (
                <div 
                  key={index} 
                  className={`relative space-y-3 ${index > 0 ? 'animate-in fade-in duration-350' : ''}`}
                >
                  {/* Circle indicator on vertical timeline */}
                  <div className="w-3.5 h-3.5 rounded-full bg-blue-500 absolute -left-[25px] top-3 border-2 border-white shadow-sm" />
                  
                  {/* Service indicator label */}
                  <div className="flex items-center justify-between">
                    <div>
                      {index === 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wide">
                          Servicio de Ingreso
                        </span>
                      ) : (
                        index === 1 && (
                          <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block mb-1">
                            Ingreso a Otros Servicios (Traslados de Sala)
                          </span>
                        )
                      )}
                    </div>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveService(index)}
                        className="p-1 px-2 text-[10px] text-slate-400 hover:text-rose-650 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Trash className="w-3 h-3" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>

                  {/* Input Fields Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Nombre del Servicio *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Pediatría Especialidades B"
                        value={item.servicio}
                        onChange={(e) => handleServiceChange(index, 'servicio', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Fecha Ingreso del Servicio *</label>
                      <input
                        type="date"
                        required
                        value={item.fechaIngresoServicio}
                        onChange={(e) => handleServiceChange(index, 'fechaIngresoServicio', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Hora Ingreso del Servicio *</label>
                      <input
                        type="time"
                        required
                        value={item.horaIngresoServicio}
                        onChange={(e) => handleServiceChange(index, 'horaIngresoServicio', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right column: Discharge & KPI total days card */}
        <div className="space-y-5 bg-slate-50/40 p-4 rounded-2xl border border-slate-100 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2">Egreso y Alta Médica</span>
            
            {/* Fecha Alta Administrativa / Programada */}
            <div className="space-y-2">
              <label htmlFor="fechaAlta" className="text-xs font-bold text-slate-600 uppercase tracking-wide block">
                Fecha de Alta Clínica *
              </label>
              <input
                type="date"
                id="fechaAlta"
                required
                value={data.fechaAlta}
                onChange={(e) => handleFieldChange('fechaAlta', e.target.value)}
                className="w-full text-sm text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Fecha Egreso Real */}
            <div className="space-y-2">
              <label htmlFor="fechaEgreso" className="text-xs font-bold text-slate-600 uppercase tracking-wide block">
                Fecha Egreso Físico *
              </label>
              <input
                type="date"
                id="fechaEgreso"
                required
                value={data.fechaEgreso}
                onChange={(e) => handleFieldChange('fechaEgreso', e.target.value)}
                className="w-full text-sm text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Hora Egreso Real */}
            <div className="space-y-2">
              <label htmlFor="horaEgreso" className="text-xs font-bold text-slate-600 uppercase tracking-wide block">
                Hora de Egreso / Cierre *
              </label>
              <input
                type="time"
                id="horaEgreso"
                required
                value={data.horaEgreso}
                onChange={(e) => handleFieldChange('horaEgreso', e.target.value)}
                className="w-full text-sm text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* KPI Estancia Card with big outstanding numbers */}
          <div className="bg-slate-50 border border-slate-150 p-5 rounded-xl text-center shadow-xs select-none mt-4">
            <div className="text-[10px] font-bold text-slate-450 uppercase tracking-widest font-sans">Diferencia Total en Estadía</div>
            <div className="text-4xl font-extrabold text-slate-850 my-1">{data.estadiaTotalDias}</div>
            <div className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">
              {data.estadiaTotalDias === 1 ? 'Día de Estancia Total' : 'Días de Estancia Total'}
            </div>
            <p className="text-[9px] text-slate-400 font-medium mt-1.5 leading-tight">Valor recalculado de forma pasiva con el visado INSN</p>
          </div>

        </div>

      </div>

    </div>
  );
}
