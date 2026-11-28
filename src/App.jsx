import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';
import { useTextScale } from './hooks/useTextScale';
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { AuditoriasView } from './views/AuditoriasView';
import { EvidenciasView } from './views/EvidenciasView';
import { HallazgosView } from './views/HallazgosView';
import { ReportesView } from './views/ReportesView';

export default function App() {
  useTextScale(); // Aplica en <html> la preferencia de tamaño de texto guardada

  return (
    <AppProvider>
      <Routes>
        {/* Ruta de Login Pública */}
        <Route path="/login" element={<LoginView />} />

        {/* Rutas Protegidas con Layout Principal */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardView />} />
          <Route path="/auditorias" element={<AuditoriasView />} />
          <Route path="/evidencias" element={<EvidenciasView />} />
          <Route path="/hallazgos" element={<HallazgosView />} />
          <Route path="/reportes" element={<ReportesView />} />
        </Route>

        {/* Redirección por defecto */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppProvider>
  );
}
