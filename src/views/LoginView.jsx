import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  GraduationCap,
  LogIn,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_USERS, ROLES } from '../data/mockData';

export function LoginView() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [rolSeleccionado, setRolSeleccionado] = useState(ROLES.ADMIN);
  const [correo, setCorreo] = useState(DEMO_USERS[ROLES.ADMIN].correo);
  const [password, setPassword] = useState('Auditoria2026!');
  const [errorCorreo, setErrorCorreo] = useState('');
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Cambiar rol de prueba
  const handleSelectRole = (rol) => {
    setRolSeleccionado(rol);
    const demo = DEMO_USERS[rol];
    if (demo) {
      setCorreo(demo.correo);
      setErrorCorreo('');
    }
  };

  // Validación en tiempo real del correo institucional @utsjr.edu.mx
  const validateCorreo = (val) => {
    const trimmed = val.trim().toLowerCase();
    if (!trimmed) {
      setErrorCorreo('El correo institucional es obligatorio.');
      return false;
    }
    const regex = /^[a-zA-Z0-9._%+-]+@utsjr\.edu\.mx$/;
    if (!regex.test(trimmed)) {
      setErrorCorreo('Debe ser un correo institucional válido con terminación @utsjr.edu.mx');
      return false;
    }
    setErrorCorreo('');
    return true;
  };

  const handleCorreoChange = (e) => {
    const val = e.target.value;
    setCorreo(val);
    validateCorreo(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    const isValid = validateCorreo(correo);
    if (!isValid) return;

    if (!password) {
      setGeneralError('Por favor ingresa tu contraseña.');
      return;
    }

    setLoading(true);
    try {
      await login({
        correo: correo.trim().toLowerCase(),
        password,
        rolSeleccionado,
      });
      navigate('/dashboard');
    } catch {
      setGeneralError('No se pudo procesar el inicio de sesión. Revisa tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Salto accesible */}
      <a href="#login-form" className="skip-link">
        Saltar al formulario de acceso
      </a>

      {/* Hero Panel RaNaLu Labs · UTSJR */}
      <section className="login-hero" aria-label="Información institucional de la UTSJR">
        {/* Detalle orgánico-digital: líneas y nodos de circuito */}
        <svg className="circuit-decor" viewBox="0 0 360 640" fill="none" aria-hidden="true" focusable="false">
          <path d="M340 40H250l-40 40h-70M360 120h-90l-50 50v90M20 480h110l40-40h120" stroke="#A8BB9A" strokeWidth="1.4" />
          <circle cx="250" cy="40" r="4" fill="#87A83D" />
          <circle cx="140" cy="80" r="4" fill="#87A83D" />
          <circle cx="270" cy="120" r="4" fill="#87A83D" />
          <circle cx="220" cy="260" r="4" fill="#87A83D" />
          <circle cx="130" cy="480" r="4" fill="#87A83D" />
          <circle cx="270" cy="440" r="4" fill="#87A83D" />
          <circle cx="32" cy="32" r="70" stroke="#87A83D" strokeWidth="1" opacity="0.5" />
        </svg>

        <div>
          <div className="login-hero-badge">
            <img
              className="login-logo-img brand-logo-img"
              src="/logo-ranalu.jpg"
              alt="Logotipo RaNaLu Labs"
              width="28"
              height="28"
            />
            <span>SGAA UTSJR · RaNaLu Labs</span>
          </div>

          <h1>
            Sistema Web de Gestión y Automatización de Auditorías Académicas y Administrativas
          </h1>
          <span className="brand-motto">Pequeños saltos, grandes soluciones</span>
          <p>
            Plataforma centralizada para la planeación, recolección de evidencias, evaluación de
            criterios normativos (ISO 9001:2015 y CACEI) y control de no conformidades con trazabilidad total.
          </p>

          <ul className="login-features">
            <li>
              <CheckCircle2 size={18} color="#87A83D" aria-hidden="true" />
              <span>Acreditación y seguimiento riguroso del marco CACEI y Sistema de Gestión de Calidad ISO 9001.</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#87A83D" aria-hidden="true" />
              <span>Control de acceso basado en roles (RBAC) para Auditores, Docentes y Autoridades Académicas.</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#87A83D" aria-hidden="true" />
              <span>Generación instantánea de reportes ejecutivos en PDF y hojas de trabajo en Excel.</span>
            </li>
          </ul>
        </div>

        <div style={{ fontSize: '0.82rem', color: '#A8BB9A', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '16px' }}>
          <span>© 2026 Universidad Tecnológica de San Juan del Río. Calidad y Excelencia Tecnológica.</span>
        </div>
      </section>

      {/* Formulario de Acceso */}
      <main id="login-form" className="login-form-panel" tabIndex="-1">
        <div className="login-card">
          <div style={{ textAlign: 'center', marginBottom: '22px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--utsjr-navy)', margin: '0 0 4px' }}>
              Iniciar Sesión
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
              Ingresa con tu cuenta institucional UTSJR
            </p>
          </div>

          {generalError && (
            <div className="alert-banner danger" role="status" aria-live="polite">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{generalError}</span>
            </div>
          )}

          {/* Selector de rol para pruebas y demostración */}
          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 16px 0' }}>
            <legend className="form-label" style={{ marginBottom: '8px' }}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Selecciona tu Rol para Pruebas (RBAC)</span>
            </legend>
            <div className="role-selector-grid" role="radiogroup">
              <button
                type="button"
                role="radio"
                aria-checked={rolSeleccionado === ROLES.ADMIN}
                className={`role-chip-btn ${rolSeleccionado === ROLES.ADMIN ? 'active' : ''}`}
                onClick={() => handleSelectRole(ROLES.ADMIN)}
              >
                <ShieldCheck size={18} aria-hidden="true" />
                <span>Administrador</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={rolSeleccionado === ROLES.AUDITOR}
                className={`role-chip-btn ${rolSeleccionado === ROLES.AUDITOR ? 'active' : ''}`}
                onClick={() => handleSelectRole(ROLES.AUDITOR)}
              >
                <UserCheck size={18} aria-hidden="true" />
                <span>Auditor Líder</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={rolSeleccionado === ROLES.DOCENTE}
                className={`role-chip-btn ${rolSeleccionado === ROLES.DOCENTE ? 'active' : ''}`}
                onClick={() => handleSelectRole(ROLES.DOCENTE)}
              >
                <GraduationCap size={18} aria-hidden="true" />
                <span>Docente/Auditado</span>
              </button>
            </div>
          </fieldset>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="correo" className="form-label">
                <Mail size={16} aria-hidden="true" />
                <span>Correo Institucional</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="correo"
                name="correo"
                type="email"
                required
                aria-required="true"
                className="form-control"
                placeholder="usuario@utsjr.edu.mx"
                value={correo}
                onChange={handleCorreoChange}
                aria-invalid={!!errorCorreo}
                aria-describedby={errorCorreo ? 'correo-error' : 'correo-help'}
                autoComplete="email"
              />
              <span id="correo-help" className="form-help">
                Obligatorio dominio oficial <code>@utsjr.edu.mx</code>
              </span>
              {errorCorreo && (
                <span id="correo-error" className="form-error" role="status" aria-live="polite">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errorCorreo}</span>
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <Lock size={16} aria-hidden="true" />
                <span>Contraseña</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                aria-required="true"
                className="form-control"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '10px' }}
              disabled={loading || !!errorCorreo}
            >
              <LogIn size={18} aria-hidden="true" />
              <span>{loading ? 'Validando Acceso...' : 'Ingresar al Sistema'}</span>
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              padding: '12px',
              background: 'var(--utsjr-navy-soft)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              color: 'var(--utsjr-navy)',
              display: 'flex',
              gap: '8px',
            }}
          >
            <HelpCircle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>
              <strong>Acceso demo:</strong> Puedes pulsar sobre cualquiera de los tres roles
              superiores para cargar usuarios precargados de la UTSJR y explorar todos los módulos.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
