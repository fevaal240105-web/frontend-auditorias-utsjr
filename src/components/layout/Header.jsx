import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  LogOut,
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Type,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTextScale } from '../../hooks/useTextScale';
import { ROLES } from '../../data/mockData';

export function Header({ onToggleSidebar }) {
  const { user, logout, switchRole, addToast } = useApp();
  const { scale, setScale } = useTextScale();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleIcon = (rol) => {
    if (rol === ROLES.ADMIN) return ShieldCheck;
    if (rol === ROLES.AUDITOR) return UserCheck;
    return GraduationCap;
  };

  const RoleIcon = getRoleIcon(user?.rol);

  const SCALE_OPTIONS = [
    { key: 'small', label: 'A-', ariaLabel: 'Reducir tamaño de texto al 90%' },
    { key: 'normal', label: 'A', ariaLabel: 'Restaurar tamaño de texto normal (100%)' },
    { key: 'large', label: 'A+', ariaLabel: 'Aumentar tamaño de texto al 115%' },
  ];

  const handleTextScale = (next) => {
    setScale(next);
    addToast(
      'info',
      'Tamaño de texto actualizado',
      next === 'small'
        ? 'Texto reducido al 90%.'
        : next === 'large'
          ? 'Texto aumentado al 115%.'
          : 'Texto restaurado al tamaño normal (100%).'
    );
  };

  return (
    <header className="top-header" role="banner">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Abrir o cerrar menú de navegación"
        >
          <Menu size={20} aria-hidden="true" />
          <span>Menú</span>
        </button>

        <div className="header-institution-tag">
          <span className="header-institution-title">
            Universidad Tecnológica de San Juan del Río
          </span>
          <span className="header-institution-sub">
            Sistema Institucional de Calidad y Acreditación (ISO 9001 / CACEI)
          </span>
        </div>
      </div>

      <div className="header-right">
        {/* Barra de accesibilidad: control de tamaño de texto (WCAG 1.4.4) */}
        <div
          className="a11y-text-controls"
          role="group"
          aria-label="Control de tamaño de texto"
        >
          <Type size={16} aria-hidden="true" color="#0A2E5C" />
          {SCALE_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className={`a11y-text-btn ${scale === option.key ? 'active' : ''}`}
              onClick={() => handleTextScale(option.key)}
              aria-label={option.ariaLabel}
              aria-pressed={scale === option.key}
              title={option.ariaLabel}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Selector rápido de rol en cabecera para auditorías/pruebas */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label
            htmlFor="header-role-switch"
            className="sr-only"
          >
            Cambiar rol de usuario activo
          </label>
          <select
            id="header-role-switch"
            className="form-control"
            style={{
              padding: '6px 10px',
              fontSize: '0.82rem',
              width: 'auto',
              fontWeight: '600',
              cursor: 'pointer',
            }}
            value={user?.rol || ROLES.ADMIN}
            onChange={(e) => switchRole(e.target.value)}
            aria-label="Selector rápido de rol de usuario"
          >
            <option value={ROLES.ADMIN}>Rol: Administrador</option>
            <option value={ROLES.AUDITOR}>Rol: Auditor Líder/Interno</option>
            <option value={ROLES.DOCENTE}>Rol: Docente/Auditado</option>
          </select>
        </div>

        {user && (
          <div className="user-pill" title={`Departamento: ${user.departamento || 'UTSJR'}`}>
            <div className="user-avatar" aria-hidden="true">
              {user.nombre
                ? user.nombre
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                : 'U'}
            </div>
            <div className="user-details">
              <span className="user-name">{user.nombre}</span>
              <span className="user-role" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <RoleIcon size={13} aria-hidden="true" />
                <span>{user.rol}</span>
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={handleLogout}
          aria-label="Cerrar sesión actual"
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </header>
  );
}
