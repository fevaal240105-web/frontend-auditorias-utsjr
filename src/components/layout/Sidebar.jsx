import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  FolderUp,
  AlertTriangle,
  FileSpreadsheet,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function Sidebar({ isOpen, onClose }) {
  const { serverStatus, pingServer } = useApp();

  const navItems = [
    {
      to: '/dashboard',
      label: 'Panel Principal',
      icon: LayoutDashboard,
    },
    {
      to: '/auditorias',
      label: 'Auditorías',
      icon: ClipboardList,
    },
    {
      to: '/evidencias',
      label: 'Gestor de Evidencias',
      icon: FolderUp,
    },
    {
      to: '/hallazgos',
      label: 'Control de Hallazgos',
      icon: AlertTriangle,
    },
    {
      to: '/reportes',
      label: 'Reportes Ejecutivos',
      icon: FileSpreadsheet,
    },
  ];

  return (
    <aside
      className={`sidebar ${isOpen ? 'open' : ''}`}
      aria-label="Navegación principal del sistema"
    >
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%230A2E5C'/%3E%3Cpath d='M16 20h32v6H16zm0 10h24v6H16zm0 10h18v6H16z' fill='%23ffffff'/%3E%3Ccircle cx='46' cy='43' r='9' fill='%23008F39'/%3E%3Cpath d='M42 43l3 3 5-6' stroke='%23ffffff' stroke-width='2.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
            alt="Logotipo institucional de la Universidad Tecnológica de San Juan del Río"
            width="44"
            height="44"
            className="sidebar-logo-img"
          />
        </div>
        <div className="sidebar-brand-text">
          <h1>SGAA UTSJR</h1>
          <span>Auditorías Académicas</span>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Menú principal de auditorías">
        <p className="sidebar-section-label">Módulos del Sistema</p>
        <ul className="sidebar-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                  onClick={onClose}
                >
                  <Icon size={19} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="api-status-box">
          <div className="api-status-row">
            {serverStatus.online ? (
              <>
                <Wifi size={17} color="#008F39" aria-hidden="true" />
                <span style={{ color: '#86EFAC' }}>API en línea</span>
              </>
            ) : (
              <>
                <WifiOff size={17} color="#FBBF24" aria-hidden="true" />
                <span style={{ color: '#FDE68A' }}>Modo Mock Activo</span>
              </>
            )}
          </div>
          <span className="api-status-meta">
            {serverStatus.online
              ? 'Conectado a api-auditorias.onrender.com'
              : 'Render en frío o sin conexión. Usando respaldo de demostración.'}
          </span>
          <button
            type="button"
            className="btn-sidebar-refresh"
            onClick={pingServer}
            title="Reintentar verificación con el servidor"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Verificar Conexión</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
