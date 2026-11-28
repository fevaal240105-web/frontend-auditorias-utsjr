import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, Link, Navigate } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ToastContainer } from '../common/Feedback';
import { useApp } from '../../context/AppContext';

const ROUTE_LABELS = {
  dashboard: 'Panel Principal',
  auditorias: 'Módulo de Auditorías',
  evidencias: 'Gestor de Evidencias',
  hallazgos: 'Control de Hallazgos',
  reportes: 'Reportes Ejecutivos',
};

export function Layout() {
  const { user } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const pathParts = location.pathname.split('/').filter(Boolean);

  // Cerrar el drawer móvil con la tecla Escape (WCAG 2.1 AA — 2.1.2 Sin trampa de teclado)
  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  // Al navegar, cerrar el drawer para no ocultar el contenido con teclado
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      {/* Salto de accesibilidad para teclado (WCAG 2.1 AA) */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('main-content');
          main?.focus();
          main?.scrollIntoView({ block: 'start' });
        }}
      >
        Saltar al contenido principal
      </a>

      {/* Backdrop en pantallas pequeñas */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        role="presentation"
      />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main-wrapper">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <main id="main-content" className="main-content" tabIndex="-1">
          {/* Migas de pan (Breadcrumbs) con semántica completa */}
          <nav aria-label="Migas de pan" className="breadcrumbs">
            <ol>
              <li>
                <Link to="/dashboard">
                  <Home size={15} aria-hidden="true" />
                  <span>Inicio</span>
                </Link>
              </li>
              {pathParts.map((part, index) => {
                const routeTo = `/${pathParts.slice(0, index + 1).join('/')}`;
                const isLast = index === pathParts.length - 1;
                const label = ROUTE_LABELS[part] || decodeURIComponent(part);

                return (
                  <li key={routeTo}>
                    <ChevronRight size={14} aria-hidden="true" color="#94A3B8" />
                    {isLast ? (
                      <span aria-current="page">{label}</span>
                    ) : (
                      <Link to={routeTo}>{label}</Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
