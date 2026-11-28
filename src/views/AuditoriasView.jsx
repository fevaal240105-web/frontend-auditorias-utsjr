import React, { useState, useMemo, useEffect } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Lock,
  Layers,
  Calendar,
  User,
  X,
  FileCheck2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge, ProgressBar } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/Feedback';
import { PROGRAMAS_EDUCATIVOS, NORMAS, ROLES } from '../data/mockData';

export function AuditoriasView() {
  const { auditorias, updateAuditoriaStatus, user, addToast } = useApp();

  // Filtros
  const [filtroPrograma, setFiltroPrograma] = useState('TODOS');
  const [filtroNorma, setFiltroNorma] = useState('TODAS');
  const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');

  // Modal de detalle
  const [auditoriaDetalle, setAuditoriaDetalle] = useState(null);

  // Modal de confirmación de cierre
  const [auditoriaACerrar, setAuditoriaACerrar] = useState(null);

  // Cerrar el modal de detalle con la tecla Escape (WCAG 2.1 AA — 2.1.2)
  useEffect(() => {
    if (!auditoriaDetalle) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setAuditoriaDetalle(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [auditoriaDetalle]);

  const canCloseAuditoria = user?.rol === ROLES.ADMIN || user?.rol === ROLES.AUDITOR;

  // Filtrado reactivo
  const auditoriasFiltradas = useMemo(() => {
    return auditorias.filter((item) => {
      if (filtroPrograma !== 'TODOS' && item.programa !== filtroPrograma) return false;
      if (filtroNorma !== 'TODAS' && item.norma !== filtroNorma) return false;
      if (filtroEstatus !== 'TODOS' && item.estatus !== filtroEstatus) return false;
      if (busqueda.trim()) {
        const query = busqueda.toLowerCase();
        const matchTitle = item.titulo.toLowerCase().includes(query);
        const matchCode = item.codigo.toLowerCase().includes(query);
        const matchAuditor = item.auditorLider.toLowerCase().includes(query);
        if (!matchTitle && !matchCode && !matchAuditor) return false;
      }
      return true;
    });
  }, [auditorias, filtroPrograma, filtroNorma, filtroEstatus, busqueda]);

  const handleConfirmarCierre = () => {
    if (!auditoriaACerrar) return;
    updateAuditoriaStatus(auditoriaACerrar.id, 'Cerrada');
    addToast(
      'success',
      'Auditoría Cerrada',
      `La auditoría "${auditoriaACerrar.codigo}" ha quedado cerrada exitosamente.`
    );
    setAuditoriaACerrar(null);
    if (auditoriaDetalle?.id === auditoriaACerrar.id) {
      setAuditoriaDetalle((prev) => ({ ...prev, estatus: 'Cerrada' }));
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">
            <ClipboardList size={28} aria-hidden="true" />
            <span>Módulo de Auditorías Académicas y Administrativas</span>
          </h1>
          <p className="page-subtitle">
            Gestión, filtrado por programa académico, seguimiento de normas y evaluación detallada de criterios.
          </p>
        </div>
      </header>

      {/* Barra de Filtros */}
      <section className="filters-bar" aria-label="Filtros de búsqueda de auditorías">
        <div className="filter-item" style={{ flex: '1.4' }}>
          <label htmlFor="search-audit" className="form-label">
            <Search size={15} aria-hidden="true" />
            <span>Buscar Auditoría</span>
          </label>
          <input
            id="search-audit"
            type="search"
            className="form-control"
            placeholder="Buscar por código, título o auditor líder..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="filter-item">
          <label htmlFor="filter-prog" className="form-label">
            <Layers size={15} aria-hidden="true" />
            <span>Programa Educativo</span>
          </label>
          <select
            id="filter-prog"
            className="form-control"
            value={filtroPrograma}
            onChange={(e) => setFiltroPrograma(e.target.value)}
          >
            <option value="TODOS">Todos los Programas</option>
            {PROGRAMAS_EDUCATIVOS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="filter-norma" className="form-label">
            <Filter size={15} aria-hidden="true" />
            <span>Norma</span>
          </label>
          <select
            id="filter-norma"
            className="form-control"
            value={filtroNorma}
            onChange={(e) => setFiltroNorma(e.target.value)}
          >
            <option value="TODAS">Todas las Normas</option>
            {NORMAS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="filter-status" className="form-label">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>Estatus</span>
          </label>
          <select
            id="filter-status"
            className="form-control"
            value={filtroEstatus}
            onChange={(e) => setFiltroEstatus(e.target.value)}
          >
            <option value="TODOS">Todos los Estatus</option>
            <option value="En Proceso">En Proceso</option>
            <option value="En Revisión">En Revisión</option>
            <option value="Programada">Programada</option>
            <option value="Cerrada">Cerrada</option>
          </select>
        </div>

        {(filtroPrograma !== 'TODOS' ||
          filtroNorma !== 'TODAS' ||
          filtroEstatus !== 'TODOS' ||
          busqueda) && (
          <button
            type="button"
            className="btn btn-secondary"
            style={{ height: '42px' }}
            onClick={() => {
              setFiltroPrograma('TODOS');
              setFiltroNorma('TODAS');
              setFiltroEstatus('TODOS');
              setBusqueda('');
            }}
          >
            <X size={16} aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        )}
      </section>

      {/* Tabla de Auditorías */}
      <div className="table-responsive" tabIndex="0" role="region" aria-label="Listado de Auditorías">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Título y Programa</th>
              <th scope="col">Norma</th>
              <th scope="col">Auditor Líder</th>
              <th scope="col">Cierre Previsto</th>
              <th scope="col">Cumplimiento</th>
              <th scope="col">Estatus</th>
              <th scope="col" style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {auditoriasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}>
                  No se encontraron auditorías con los criterios de búsqueda especificados.
                </td>
              </tr>
            ) : (
              auditoriasFiltradas.map((aud) => (
                <tr key={aud.id}>
                  <td>
                    <strong style={{ color: 'var(--utsjr-navy)' }}>{aud.codigo}</strong>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{aud.titulo}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {aud.programa}
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '3px 8px',
                        background: 'var(--utsjr-navy-soft)',
                        color: 'var(--utsjr-navy)',
                        borderRadius: '4px',
                        fontWeight: 700,
                        fontSize: '0.78rem',
                      }}
                    >
                      {aud.norma}
                    </span>
                  </td>
                  <td>{aud.auditorLider}</td>
                  <td>{aud.fechaCierreProgramada}</td>
                  <td style={{ minWidth: '130px' }}>
                    <ProgressBar
                      value={aud.cumplimiento}
                      label={`Cumplimiento de ${aud.codigo}: ${aud.cumplimiento}%`}
                    />
                  </td>
                  <td>
                    <StatusBadge status={aud.estatus} />
                  </td>
                  <td>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => setAuditoriaDetalle(aud)}
                        aria-label={`Detalles: criterios de la auditoría ${aud.codigo}`}
                      >
                        <Eye size={15} aria-hidden="true" />
                        <span>Detalles</span>
                      </button>

                      {canCloseAuditoria && aud.estatus !== 'Cerrada' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setAuditoriaACerrar(aud)}
                          aria-label={`Cerrar auditoría ${aud.codigo}`}
                        >
                          <Lock size={14} aria-hidden="true" />
                          <span>Cerrar</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Detalle con Criterios Evaluados */}
      {auditoriaDetalle && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAuditoriaDetalle(null);
          }}
        >
          <div
            className="modal-dialog wide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detalle-auditoria-title"
          >
            <div className="modal-header">
              <div>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--utsjr-green-text)' }}>
                  {auditoriaDetalle.norma} • {auditoriaDetalle.codigo}
                </span>
                <h2 id="detalle-auditoria-title" className="modal-title" style={{ marginTop: '2px' }}>
                  <ClipboardList size={22} aria-hidden="true" />
                  <span>{auditoriaDetalle.titulo}</span>
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setAuditoriaDetalle(null)}
                aria-label="Cerrar ventana de detalles"
              >
                <X size={18} aria-hidden="true" />
                <span>Cerrar</span>
              </button>
            </div>

            <div className="modal-body">
              {/* Metadatos */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  padding: '14px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '18px',
                  fontSize: '0.88rem',
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Programa:</span>
                  <strong>{auditoriaDetalle.programa}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Auditor Líder:</span>
                  <strong>{auditoriaDetalle.auditorLider}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Responsable Auditado:</span>
                  <strong>{auditoriaDetalle.responsableAuditado}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block' }}>Estado Actual:</span>
                  <StatusBadge status={auditoriaDetalle.estatus} />
                </div>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--utsjr-navy)', margin: '16px 0 10px' }}>
                Criterios de Evaluación Normativa
              </h3>

              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Código</th>
                      <th scope="col">Criterio / Requisito</th>
                      <th scope="col">Responsable</th>
                      <th scope="col">Fecha Límite</th>
                      <th scope="col">Evaluación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditoriaDetalle.criterios && auditoriaDetalle.criterios.length > 0 ? (
                      auditoriaDetalle.criterios.map((crit) => (
                        <tr key={crit.id}>
                          <td><strong>{crit.codigo}</strong></td>
                          <td>{crit.nombre}</td>
                          <td>{crit.responsable}</td>
                          <td>{crit.fechaLimite}</td>
                          <td>
                            <StatusBadge status={crit.estado} />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                          No hay criterios asignados directamente en esta auditoría.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAuditoriaDetalle(null)}
              >
                <span>Cerrar Vista</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación de Cierre */}
      <ConfirmModal
        isOpen={!!auditoriaACerrar}
        title="¿Deseas cerrar esta auditoría?"
        message={`Estás a punto de dar por concluida la auditoría "${auditoriaACerrar?.titulo}". Una vez cerrada, no se podrán agregar nuevos hallazgos ni alterar el estatus de los criterios.`}
        confirmLabel="Cerrar Auditoría Definitivamente"
        cancelLabel="Cancelar"
        variant="danger"
        onConfirm={handleConfirmarCierre}
        onCancel={() => setAuditoriaACerrar(null)}
      />
    </div>
  );
}
