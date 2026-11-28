import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  FolderCheck,
  AlertOctagon,
  Percent,
  ArrowRight,
  PlusCircle,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge, ProgressBar } from '../components/common/StatusBadge';

export function DashboardView() {
  const { auditorias, evidencias, hallazgos, user } = useApp();
  const navigate = useNavigate();

  // Métricas KPI
  const auditoriasActivas = auditorias.filter(
    (a) => a.estatus === 'En Proceso' || a.estatus === 'En Revisión'
  ).length;

  const evidenciasEntregadas = evidencias.length;
  const hallazgosAbiertos = hallazgos.filter(
    (h) => h.estatus === 'Abierto' || h.estatus === 'En Seguimiento'
  ).length;

  const promedioCumplimiento = auditorias.length
    ? Math.round(
        auditorias.reduce((acc, curr) => acc + (curr.cumplimiento || 0), 0) /
          auditorias.length
      )
    : 0;

  // Criterios pendientes de revisión o entrega (1 clic)
  const criteriosPendientes = auditorias
    .flatMap((aud) =>
      (aud.criterios || []).map((crit) => ({
        ...crit,
        auditoriaId: aud.id,
        auditoriaTitulo: aud.titulo,
        programa: aud.programa,
        norma: aud.norma,
      }))
    )
    .filter((c) => c.estado === 'Pendiente' || c.estado === 'En Revisión' || c.estado === 'No Conformidad')
    .slice(0, 5);

  return (
    <div>
      {/* Encabezado */}
      <header className="page-header">
        <div>
          <h1 className="page-title">
            <ClipboardCheck size={28} aria-hidden="true" />
            <span>Tablero de Control de Auditorías</span>
          </h1>
          <p className="page-subtitle">
            Monitoreo en tiempo real del cumplimiento normativo (ISO 9001:2015 y CACEI) en la UTSJR.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/evidencias')}
            aria-label="Subir Evidencia: abrir el gestor de evidencias"
          >
            <FolderCheck size={16} aria-hidden="true" />
            <span>Subir Evidencia</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/reportes')}
            aria-label="Generar Reporte: resumen ejecutivo consolidado"
          >
            <FileText size={16} aria-hidden="true" />
            <span>Generar Reporte</span>
          </button>
        </div>
      </header>

      {/* Tarjeta de bienvenida personalizada (identidad RaNaLu Labs) */}
      <div className="card welcome">
        <svg className="circuit-decor" viewBox="0 0 400 200" fill="none" aria-hidden="true" focusable="false">
          <path d="M400 20H300l-40 40H210M400 80h-70l-45 45v60M40 180h90l35-35h120" stroke="#A8BB9A" strokeWidth="1.4" />
          <circle cx="300" cy="20" r="4" fill="#87A83D" />
          <circle cx="210" cy="60" r="4" fill="#87A83D" />
          <circle cx="330" cy="80" r="4" fill="#87A83D" />
          <circle cx="285" cy="185" r="4" fill="#87A83D" />
          <circle cx="130" cy="180" r="4" fill="#87A83D" />
          <circle cx="265" cy="145" r="4" fill="#87A83D" />
        </svg>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A8BB9A' }}>
              Sesión activa de {user?.rol}
            </span>
            <h2 style={{ fontSize: '1.3rem', margin: '4px 0 6px', color: '#FFFFFF' }}>
              Bienvenido(a), {user?.nombre}
            </h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#E6E9D7' }}>
              Departamento asignado: <strong>{user?.departamento}</strong>. Todas las métricas reflejan el ciclo institucional 2026.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                background: 'rgba(255,255,255,0.15)',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              <Sparkles size={16} color="#B5B86B" aria-hidden="true" />
              <span>Ciclo de Acreditación Activo</span>
            </span>
          </div>
        </div>
      </div>

      {/* Tarjetas KPI */}
      <section aria-label="Indicadores Clave de Desempeño (KPIs)" className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Auditorías Activas</span>
            <div className="kpi-icon-box" aria-hidden="true">
              <ClipboardCheck size={20} aria-hidden="true" />
            </div>
          </div>
          <div className="kpi-value">{auditoriasActivas}</div>
          <div className="kpi-meta">
            <span>De un total de {auditorias.length} registradas</span>
          </div>
        </article>

        <article className="kpi-card green">
          <div className="kpi-top">
            <span className="kpi-label">Evidencias Entregadas</span>
            <div className="kpi-icon-box" aria-hidden="true">
              <FolderCheck size={20} aria-hidden="true" />
            </div>
          </div>
          <div className="kpi-value">{evidenciasEntregadas}</div>
          <div className="kpi-meta">
            <span>PDF, Word y Excel recibidos</span>
          </div>
        </article>

        <article className="kpi-card warning">
          <div className="kpi-top">
            <span className="kpi-label">Hallazgos Abiertos</span>
            <div className="kpi-icon-box" aria-hidden="true">
              <AlertOctagon size={20} aria-hidden="true" />
            </div>
          </div>
          <div className="kpi-value">{hallazgosAbiertos}</div>
          <div className="kpi-meta">
            <span>Requieren acción correctiva</span>
          </div>
        </article>

        <article className="kpi-card green">
          <div className="kpi-top">
            <span className="kpi-label">% Cumplimiento Global</span>
            <div className="kpi-icon-box" aria-hidden="true">
              <Percent size={20} aria-hidden="true" />
            </div>
          </div>
          <div className="kpi-value">{promedioCumplimiento}%</div>
          <div className="kpi-meta" style={{ width: '100%' }}>
            <ProgressBar value={promedioCumplimiento} label="Cumplimiento global del 80%" />
          </div>
        </article>
      </section>

      {/* Grid de 2 Columnas: Criterios pendientes de revisión y Auditorías vigentes */}
      <div className="grid-2">
        {/* Accesos directos en 1 clic a Criterios Pendientes */}
        <section className="card" aria-labelledby="pendientes-heading">
          <div className="card-header">
            <h2 id="pendientes-heading" className="card-title">
              <Clock size={20} aria-hidden="true" />
              <span>Criterios Pendientes de Atención (Acceso Rápido)</span>
            </h2>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => navigate('/evidencias')}
              aria-label="Ver Gestor: evidencias y criterios pendientes"
            >
              <span>Ver Gestor</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {criteriosPendientes.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>
                No hay criterios pendientes en este momento.
              </p>
            ) : (
              criteriosPendientes.map((crit) => (
                <div
                  key={crit.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '220px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--utsjr-navy)' }}>
                        {crit.nombre}
                      </strong>
                      <StatusBadge status={crit.estado} />
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <span>{crit.programa}</span> • Norma: <strong>{crit.norma}</strong> • Vence:{' '}
                      <strong>{crit.fechaLimite}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => navigate(`/evidencias?criterioId=${crit.id}`)}
                    aria-label={`Atender en 1 Clic: criterio ${crit.nombre}`}
                  >
                    <PlusCircle size={14} aria-hidden="true" />
                    <span>Atender en 1 Clic</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Resumen de Auditorías del Periodo */}
        <section className="card" aria-labelledby="auditorias-resumen-heading">
          <div className="card-header">
            <h2 id="auditorias-resumen-heading" className="card-title">
              <ClipboardCheck size={20} aria-hidden="true" />
              <span>Avance por Auditoría Institucional</span>
            </h2>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => navigate('/auditorias')}
              aria-label="Ver Todas: auditorías institucionales"
            >
              <span>Ver Todas</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {auditorias.slice(0, 4).map((aud) => (
              <div
                key={aud.id}
                style={{
                  padding: '12px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  background: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontWeight: 700, color: 'var(--utsjr-navy)', fontSize: '0.92rem' }}>
                    {aud.titulo}
                  </div>
                  <StatusBadge status={aud.estatus} />
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  <span>{aud.programa}</span> | Auditor Líder: <strong>{aud.auditorLider}</strong>
                </div>
                <ProgressBar
                  value={aud.cumplimiento}
                  label={`Avance de ${aud.titulo}: ${aud.cumplimiento}%`}
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
