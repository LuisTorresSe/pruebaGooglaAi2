import React from 'react';
import { Activity, Plus, Trash2 } from 'lucide-react';
import { InterconsultaItem, EpicrisisFormData } from '../types';

interface SeccionEvolucionInterconsultasProps {
  formData: EpicrisisFormData;
  interconsultas: InterconsultaItem[];
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onAddInterconsulta: () => void;
  onRemoveInterconsulta: (id: string) => void;
  onUpdateInterconsulta: (id: string, field: keyof InterconsultaItem, value: string) => void;
}

export function SeccionEvolucionInterconsultas({
  formData,
  interconsultas,
  handleInputChange,
  onAddInterconsulta,
  onRemoveInterconsulta,
  onUpdateInterconsulta,
}: SeccionEvolucionInterconsultasProps) {
  return (
    <div id="seccion-4" className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Activity className="w-5 h-5 text-blue-600" />
        <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">Evolución Clínica e Interconsultas Especializadas</h4>
      </div>

      <div className="space-y-2">
        <label htmlFor="descripcionEvolucion" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          Descripción de la Evolución Médica Global (Curso en Piso)
        </label>
        <textarea
          id="descripcionEvolucion"
          name="descripcionEvolucion"
          rows={3}
          value={formData.descripcionEvolucion}
          onChange={handleInputChange}
          className="w-full text-sm text-slate-800 bg-slate-50/45 border border-slate-205 rounded-xl px-4 py-3 placeholder-slate-400 focus:outline-hidden focus:ring-1.5 focus:ring-blue-500 focus:bg-white"
          placeholder="Indique cómo toleró el esquema hídrico, respuesta a medicamentos orales, evolución de la curva térmica y parámetros ventilatorios."
        />
      </div>

      {/* Interconsultas Dynamic Interactive Table */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Registro de Interconsultas de Especialistas</span>
          <button
            type="button"
            onClick={onAddInterconsulta}
            className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg flex items-center gap-1 cursor-pointer transition-colors border border-blue-100"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar Interconsulta</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-150 rounded-xl">
          <table className="min-w-[700px] w-full divide-y divide-slate-150">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider w-36">Fecha Consulta</th>
                <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider w-48">Especialidad Solicitada</th>
                <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Conclusión de Informe Clínico</th>
                <th scope="col" className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider w-16">Eliminar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {interconsultas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-400 italic">No se han registrado interconsultas especializadas para esta atención clínica.</td>
                </tr>
              ) : (
                interconsultas.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="px-3 py-2">
                      <input
                        type="date"
                        value={item.fecha}
                        onChange={(e) => onUpdateInterconsulta(item.id, 'fecha', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/55 border border-slate-205 rounded-lg px-2 py-1 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white cursor-pointer"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        placeholder="Ej: Cardiología Ped."
                        value={item.especialidad}
                        onChange={(e) => onUpdateInterconsulta(item.id, 'especialidad', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/55 border border-slate-205 rounded-lg px-2 py-1 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        placeholder="Resumen del visado o contra-revolución..."
                        value={item.conclusion}
                        onChange={(e) => onUpdateInterconsulta(item.id, 'conclusion', e.target.value)}
                        className="w-full text-xs text-slate-800 bg-slate-50/55 border border-slate-205 rounded-lg px-3 py-1 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => onRemoveInterconsulta(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
