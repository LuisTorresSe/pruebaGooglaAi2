import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layouts/MainLayout';
import { HospitalizadosRoutes } from './features/hospitalizacion';
import { HistoriaClinicaPage } from './features/historias-clinicas/components/HistoriaClinicaPage';
import { HeartPulse } from 'lucide-react';
import { BrandSettings } from './components/brand/BrandSettings';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center bg-slate-50 animate-in fade-in duration-300">
      <div className="h-16 w-16 rounded-full bg-hospital-blue/10 flex items-center justify-center text-hospital-blue mb-4">
        <HeartPulse className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800 mb-2">{title}</h2>
      <p className="text-slate-500 max-w-md">
        Este módulo clínico se encuentra actualmente en proceso de integración y validación con los sistemas centrales del Instituto Nacional de Salud del Niño (INSN) Sede Breña.
      </p>
      <div className="mt-6">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-hospital-yellow/15 text-yellow-800">
          Módulo en Desarrollo
        </span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          {/* Main index redirecting to hospitalizados activos */}
          <Route index element={<PlaceholderPage title="Tablero General" />} />
          <Route path="directorio" element={<PlaceholderPage title="Directorio" />} />
          <Route path="emergencia" element={<PlaceholderPage title="Emergencia" />} />
          
          {/* Hospitalizados Routes */}
          <Route path="hospitalizados/*" element={<HospitalizadosRoutes />} />
          
          {/* Form route specified in request */}
          <Route path="hospitalizados/paciente/:pacienteId/evolucion/nueva" element={<PlaceholderPage title="Nueva Evolución Médica" />} />
          
          {/* Other attention fields */}
          <Route path="consulta-externa" element={<PlaceholderPage title="Consulta Externa" />} />
          <Route path="apoyo-diagnostico" element={<PlaceholderPage title="Apoyo Diagnóstico" />} />
          <Route path="historias-clinicas" element={<HistoriaClinicaPage />} />
          <Route path="historias-clinicas/:numeroHistoria" element={<HistoriaClinicaPage />} />
          
          {/* Settings & Profile */}
          <Route path="ajustes" element={<BrandSettings />} />
          <Route path="ajustes/perfil" element={<BrandSettings />} />
          
          {/* Fallback pattern */}
          <Route path="*" element={<Navigate to="/hospitalizados/activos" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
