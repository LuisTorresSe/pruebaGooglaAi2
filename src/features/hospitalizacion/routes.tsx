import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { HospitalizadosPage } from './pages/HospitalizadosPage';
import { ExpedienteLayout } from './layouts/ExpedienteLayout';
import { EpicrisisForm } from './components/forms/EpicrisisForm';
import { EnDesarrolloView } from './components/EnDesarrolloView';

export function HospitalizadosRoutes() {
  return (
    <Routes>
      <Route index element={<HospitalizadosPage />} />
      <Route path="activos" element={<HospitalizadosPage />} />
      <Route path="altas" element={<EnDesarrolloView title="Histórico de Altas de Pacientes" />} />
      <Route path="gestion/:numeroHistoria" element={<ExpedienteLayout />}>
        <Route index element={<Navigate replace to="epicrisis" />} />
        <Route path="informe-alta" element={<EnDesarrolloView title="Informe de Alta" />} />
        <Route path="contrarreferencia" element={<EnDesarrolloView title="Contrarreferencia Médica" />} />
        <Route path="epicrisis" element={<EpicrisisForm />} />
      </Route>
      <Route path="*" element={<Navigate to="activos" replace />} />
    </Routes>
  );
}
