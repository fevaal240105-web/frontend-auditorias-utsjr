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
            className="sidebar-logo-img brand-logo-img"
            src="/logo-ranalu.jpg"
            alt="Logotipo RaNaLu Labs"
            width="44"
            height="44"
          />
        </div>
        <div className="sidebar-brand-text">
          <h1>SGAA UTSJR</h1>
          <span className="brand-signature" style={{ fontSize: '0.74rem', marginTop: '2px' }}>
            RaNaLu Labs
          </span>
          <span>Pequeños saltos, grandes soluciones</span>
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
                <Wifi size={17} color="#87A83D" aria-hidden="true" />
                <span style={{ color: '#87A83D' }}>API en línea</span>
              </>
            ) : (
              <>
                <WifiOff size={17} color="#B5B86B" aria-hidden="true" />
                <span style={{ color: '#E6E9D7' }}>Modo Mock Activo</span>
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
          <span className="brand-motto" style={{ color: '#A8BB9A', fontSize: '0.7rem' }}>
            SGAA UTSJR · RaNaLu Labs
          </span>
        </div>
      </div>
    </aside>
  );
}
