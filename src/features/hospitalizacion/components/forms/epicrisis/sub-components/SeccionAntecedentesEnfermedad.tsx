import React from 'react';
import { Stethoscope, Plus, Trash2, BookOpen, HeartPulse, Sparkles } from 'lucide-react';
import { 
  TipoAntecedenteId, 
  TIPO_ANTECEDENTE_MAP, 
  Antecedente, 
  AntecedentesEnfermedadState,
  EnfermedadActualData
} from '../types';

interface SeccionAntecedentesEnfermedadProps {
  data: AntecedentesEnfermedadState;
  onChange: (updatedData: AntecedentesEnfermedadState) => void;
}

export function SeccionAntecedentesEnfermedad({
  data,
  onChange,
}: SeccionAntecedentesEnfermedadProps) {

  // handleAddAntecedente
  const handleAddAntecedente = () => {
    onChange({
      ...data,
      antecedentes: [
        ...data.antecedentes,
        { tipoAntecedente: 1, descripcion: '' }
      ]
    });
  };

  // handleAntecedenteChange
  const handleAntecedenteChange = (
    index: number, 
    field: keyof Antecedente, 
    value: any
  ) => {
    const updatedAntecedentes = data.antecedentes.map((ant, idx) => {
      if (idx === index) {
        return { ...ant, [field]: value };
      }
      return ant;
    });
    onChange({
      ...data,
      antecedentes: updatedAntecedentes
    });
  };

  // handleRemoveAntecedente
  const handleRemoveAntecedente = (index: number) => {
    onChange({
      ...data,
      antecedentes: data.antecedentes.filter((_, idx) => idx !== index)
    });
  };

  // handleTextareaChange
  const handleTextareaChange = (
    field: keyof EnfermedadActualData, 
    value: string
  ) => {
    onChange({
      ...data,
      enfermedadActual: {
        ...data.enfermedadActual,
        [field]: value
      }
    });
  };

  return (
    <div id="seccion-2" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      
      {/* Visual Header Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-blue-600 animate-pulse" />
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">
            Antecedentes Clínicos e Historia de Enfermedad
          </h4>
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
          Mapeado C# / Dominio Clinico
        </span>
      </div>

      {/* Bloque A: Antecedentes Clínicos Dinámicos */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
              Antecedentes Personales y Clínicos del Paciente
            </span>
            <span className="text-[10px] text-slate-450 font-medium">
              Especifique la tipología e historial clínico de acuerdo a la taxonomía INSN
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddAntecedente}
            className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-lg flex items-center gap-1 cursor-pointer transition-all active:scale-97"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Añadir Antecedente</span>
          </button>
        </div>

        {data.antecedentes.length === 0 ? (
          <div className="bg-slate-50/50 p-6 rounded-xl border border-dashed border-slate-200 text-center">
            <HeartPulse className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-bold">No se registraron antecedentes médicos relevantes.</p>
            <p className="text-[10px] text-slate-400 mt-1">Haga clic en "Añadir Antecedente" para registrar factores de riesgo.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.antecedentes.map((item, index) => (
              <div 
                key={index} 
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3.5 bg-slate-50/55 rounded-xl border border-slate-100 animate-in fade-in duration-200 hover:bg-slate-50 transition-colors"
              >
                
                {/* Index Indicator & classification badge */}
                <div className="md:col-span-1 flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400 font-bold shrink-0">#{index + 1}</span>
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                </div>

                {/* Dropdown Select (C# Enumeration Mapping) */}
                <div className="md:col-span-3">
                  <select
                    id={`tipo-antecedente-${index}`}
                    value={item.tipoAntecedente}
                    onChange={(e) => handleAntecedenteChange(index, 'tipoAntecedente', Number(e.target.value) as TipoAntecedenteId)}
                    className="w-full text-xs font-extrabold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    {Object.entries(TIPO_ANTECEDENTE_MAP).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Text Field representation */}
                <div className="md:col-span-7">
                  <input
                    type="text"
                    required
                    placeholder="Ej: Asma bronquial desde los 2 años o Alergia alimentaria..."
                    value={item.descripcion}
                    onChange={(e) => handleAntecedenteChange(index, 'descripcion', e.target.value)}
                    className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Removal trigger */}
                <div className="md:col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => handleRemoveAntecedente(index)}
                    className="p-1 px-2 text-[10px] text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="md:hidden">Remover</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bloque B: Historia de Enfermedad Actual (Cajas Narrativas Expandibles) */}
      <div className="space-y-4 pt-4 border-t border-slate-100/80">
        
        <div className="space-y-0.5">
          <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
            Historia Clínica de la Enfermedad Actual (Narrativos de Ingreso)
          </span>
          <span className="text-[10px] text-slate-450 font-medium">
            Proporcione los relatos detallados respaldando el diagnostico conclusivo de egreso
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Relato Clínico / Descripción de la Enfermedad */}
          <div className="space-y-2 p-1.5 bg-white rounded-xl transition-all">
            <label 
              htmlFor="enfermedad-descripcion" 
              className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-slate-450" />
                Relato Clínico / Descripción de Enfermedad *
              </span>
              <span className="text-[9px] text-slate-400 lowercase font-medium">mínimo 20 caracteres</span>
            </label>
            <div className="rounded-xl border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all shadow-3xs overflow-hidden">
              <textarea
                id="enfermedad-descripcion"
                required
                rows={4}
                value={data.enfermedadActual.descripcion}
                onChange={(e) => handleTextareaChange('descripcion', e.target.value)}
                placeholder="Paciente inicia cuadro clínico hace 3 días caracterizado por deposiciones líquidas frecuentes de volumen moderado, vómitos repetidos e intolerancia parcial a fluidos..."
                className="w-full text-sm text-slate-800 bg-slate-50/20 border-0 p-3.5 focus:ring-0 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Examen Físico al Ingreso (Narrativo) */}
          <div className="space-y-2 p-1.5 bg-white rounded-xl transition-all">
            <label 
              htmlFor="enfermedad-examenFisico" 
              className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"
            >
              <HeartPulse className="w-3.5 h-3.5 text-slate-450" />
              Examen Físico al Ingreso (Narrativo) *
            </label>
            <div className="rounded-xl border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all shadow-3xs overflow-hidden">
              <textarea
                id="enfermedad-examenFisico"
                required
                rows={4}
                value={data.enfermedadActual.examenFisico}
                onChange={(e) => handleTextareaChange('examenFisico', e.target.value)}
                placeholder="Estado general regular, hidratado moderado, ventilando espontáneamente sin tirajes. Mucosas semi-secas, ruidos cardiacos rítmicos, abdomen blando sensible difuso..."
                className="w-full text-sm text-slate-800 bg-slate-50/20 border-0 p-3.5 focus:ring-0 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Exámenes Auxiliares de Relevancia */}
          <div className="space-y-2 p-1.5 bg-white rounded-xl transition-all">
            <label 
              htmlFor="enfermedad-examenAuxiliar" 
              className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-450" />
              Exámenes Auxiliares de Relevancia *
            </label>
            <div className="rounded-xl border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all shadow-3xs overflow-hidden">
              <textarea
                id="enfermedad-examenAuxiliar"
                required
                rows={4}
                value={data.enfermedadActual.examenAuxiliar}
                onChange={(e) => handleTextareaChange('examenAuxiliar', e.target.value)}
                placeholder="Hemograma inicial muestra ligera leucocitosis sin desvío izquierdo. Coprocultivo negativo. Electrólitos iniciales evidenciaron hipocalcemia sutil corregida..."
                className="w-full text-sm text-slate-800 bg-slate-50/20 border-0 p-3.5 focus:ring-0 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Evolución y Tratamiento Inicial */}
          <div className="space-y-2 p-1.5 bg-white rounded-xl transition-all">
            <label 
              htmlFor="enfermedad-evolucionTratamiento" 
              className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"
            >
              <Stethoscope className="w-3.5 h-3.5 text-slate-450" />
              Evolución y Tratamiento Inicial *
            </label>
            <div className="rounded-xl border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all shadow-3xs overflow-hidden">
              <textarea
                id="enfermedad-evolucionTratamiento"
                required
                rows={4}
                value={data.enfermedadActual.evolucionTratamiento}
                onChange={(e) => handleTextareaChange('evolucionTratamiento', e.target.value)}
                placeholder="Respuesta favorable al esquema salino de rehidratación parenteral rápida. Cursó con remisión total de diarreas y vómitos, tolerando adecuadamente la dieta oral..."
                className="w-full text-sm text-slate-800 bg-slate-50/20 border-0 p-3.5 focus:ring-0 focus:outline-hidden"
              />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
