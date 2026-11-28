import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  PlusCircle,
  Search,
  Filter,
  Calendar,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
  FileText,
  Clock,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createHallazgo } from '../services/api';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/Feedback';
import { ROLES } from '../data/mockData';

const SEVERIDADES = [
  'No Conformidad Mayor',
  'No Conformidad Menor',
  'Observación',
  'Oportunidad de Mejora',
];

export function HallazgosView() {
  const {
    auditorias,
    hallazgos,
    addHallazgoLocal,
    updateHallazgoLocal,
    deleteHallazgo,
    user,
    addToast,
  } = useApp();

  // Fecha mínima para el input de fecha (hoy, bloqueando fechas pasadas)
  const hoyStr = new Date().toISOString().slice(0, 10);

  // Filtros
  const [filtroSeveridad, setFiltroSeveridad] = useState('TODAS');
  const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');

  // Formulario nuevo / edición
  const [isEditing, setIsEditing] = useState(false);
  const [hallazgoEnEdicion, setHallazgoEnEdicion] = useState(null);

  // Campos formulario
  const [auditoriaId, setAuditoriaId] = useState(auditorias[0]?.id || '');
  const [criterioNombre, setCriterioNombre] = useState('5.3 Laboratorios de Redes y Cómputo (CACEI)');
  const [severidad, setSeveridad] = useState(SEVERIDADES[0]);
  const [descripcion, setDescripcion] = useState('');
  const [accionCorrectiva, setAccionCorrectiva] = useState('');
  const [fechaCompromiso, setFechaCompromiso] = useState(hoyStr);
  const [responsable, setResponsable] = useState(user?.nombre || 'Docente UTSJR');
  const [formError, setFormError] = useState('');

  // Modal eliminar
  const [hallazgoAEliminar, setHallazgoAEliminar] = useState(null);

  const canCreate = user?.rol === ROLES.ADMIN || user?.rol === ROLES.AUDITOR;

  // Filtrado reactivo
  const hallazgosFiltrados = useMemo(() => {
    return hallazgos.filter((item) => {
      if (filtroSeveridad !== 'TODAS' && item.severidad !== filtroSeveridad) return false;
      if (filtroEstatus !== 'TODOS' && item.estatus !== filtroEstatus) return false;
      if (busqueda.trim()) {
        const query = busqueda.toLowerCase();
        const matchDesc = item.descripcion.toLowerCase().includes(query);
        const matchCriterio = item.criterioNombre.toLowerCase().includes(query);
        const matchResp = item.responsable.toLowerCase().includes(query);
        if (!matchDesc && !matchCriterio && !matchResp) return false;
      }
      return true;
    });
  }, [hallazgos, filtroSeveridad, filtroEstatus, busqueda]);

  // Auditoría asociada al formulario
  const auditoriaSeleccionada = auditorias.find((a) => a.id === auditoriaId);
  const isAuditoriaCerrada = auditoriaSeleccionada?.estatus === 'Cerrada';

  // Abrir formulario para editar
  const handleEditar = (h) => {
    const parentAud = auditorias.find((a) => a.id === h.auditoriaId);
    if (parentAud?.estatus === 'Cerrada') {
      addToast(
        'warning',
        'Auditoría Cerrada',
        'No es posible editar hallazgos de una auditoría que ya ha sido cerrada.'
      );
      return;
    }

    setIsEditing(true);
    setHallazgoEnEdicion(h);
    setAuditoriaId(h.auditoriaId);
    setCriterioNombre(h.criterioNombre);
    setSeveridad(h.severidad);
    setDescripcion(h.descripcion);
    setAccionCorrectiva(h.accionCorrectiva || '');
    setFechaCompromiso(h.fechaCompromiso);
    setResponsable(h.responsable);
    setFormError('');

    // Desplazar suavemente hacia el formulario
    document.getElementById('form-hallazgo-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setIsEditing(false);
    setHallazgoEnEdicion(null);
    setDescripcion('');
    setAccionCorrectiva('');
    setFechaCompromiso(hoyStr);
    setFormError('');
  };

  // Guardar (crear o actualizar)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!descripcion.trim()) {
      setFormError('La descripción detallada del hallazgo es obligatoria.');
      return;
    }

    if (!fechaCompromiso) {
      setFormError('La fecha compromiso es obligatoria.');
      return;
    }

    // Validar bloqueo estricto de fechas pasadas
    if (fechaCompromiso < hoyStr) {
      setFormError('La fecha compromiso no puede ser anterior a la fecha actual.');
      return;
    }

    const currentAud = auditorias.find((a) => a.id === auditoriaId);

    if (isEditing && hallazgoEnEdicion) {
      updateHallazgoLocal(hallazgoEnEdicion.id, {
        auditoriaId,
        auditoriaTitulo: currentAud?.titulo || hallazgoEnEdicion.auditoriaTitulo,
        criterioNombre,
        severidad,
        descripcion: descripcion.trim(),
        accionCorrectiva: accionCorrectiva.trim(),
        fechaCompromiso,
        responsable,
      });

      addToast('success', 'Hallazgo Actualizado', 'Las modificaciones se guardaron con éxito.');
      resetForm();
    } else {
      const nuevoHallazgo = {
        id: `HAL-${Date.now().toString().slice(-4)}`,
        auditoriaId,
        auditoriaTitulo: currentAud?.titulo || 'Auditoría UTSJR',
        criterioNombre,
        severidad,
        estatus: 'Abierto',
        descripcion: descripcion.trim(),
        accionCorrectiva: accionCorrectiva.trim(),
        fechaCompromiso,
        responsable,
        fechaRegistro: hoyStr,
      };

      await createHallazgo(nuevoHallazgo);
      addHallazgoLocal(nuevoHallazgo);
      addToast(
        'success',
        'Hallazgo Registrado',
        `Se registró la observación bajo la auditoría "${currentAud?.codigo}".`
      );
      resetForm();
    }
  };

  const handleEliminarConfirmado = () => {
    if (!hallazgoAEliminar) return;
    deleteHallazgo(hallazgoAEliminar.id);
    setHallazgoAEliminar(null);
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">
            <AlertTriangle size={28} aria-hidden="true" />
            <span>Control y Seguimiento de Hallazgos</span>
          </h1>
          <p className="page-subtitle">
            Registro sistemático de no conformidades mayores, menores, observaciones y planes de acción correctiva.
          </p>
        </div>
      </header>

      {/* Grid de 2 Columnas: Formulario y Estadísticas / Guía */}
      <div id="form-hallazgo-section" className="grid-sidebar-layout" style={{ marginBottom: '28px' }}>
        {/* Formulario accesible */}
        <section className="card" aria-labelledby="form-hallazgo-title">
          <div className="card-header">
            <h2 id="form-hallazgo-title" className="card-title">
              {isEditing ? <Edit3 size={20} aria-hidden="true" /> : <PlusCircle size={20} aria-hidden="true" />}
              <span>{isEditing ? 'Editar Hallazgo / No Conformidad' : 'Registrar Nuevo Hallazgo'}</span>
            </h2>
            {isEditing && (
              <button type="button" className="btn btn-sm btn-secondary" onClick={resetForm}>
                <X size={14} aria-hidden="true" />
                <span>Cancelar Edición</span>
              </button>
            )}
          </div>

          {isAuditoriaCerrada && !isEditing && (
            <div className="alert-banner warning" role="alert">
              <Clock size={16} aria-hidden="true" />
              <span>Esta auditoría está catalogada como Cerrada. No se recomienda agregar nuevos hallazgos.</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Selección de Auditoría */}
            <div className="form-group">
              <label htmlFor="hal-auditoria" className="form-label">
                <FileText size={16} aria-hidden="true" />
                <span>Auditoría Vinculada</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="hal-auditoria"
                className="form-control"
                value={auditoriaId}
                onChange={(e) => setAuditoriaId(e.target.value)}
                aria-required="true"
                required
              >
                {auditorias.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.codigo} — {a.titulo} ({a.estatus})
                  </option>
                ))}
              </select>
            </div>

            {/* Criterio / Requisito */}
            <div className="form-group">
              <label htmlFor="hal-criterio" className="form-label">
                <span>Criterio o Cláusula Aplicable</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="hal-criterio"
                type="text"
                className="form-control"
                placeholder="Ej. 5.3 Laboratorios de Redes / ISO 8.5.1"
                value={criterioNombre}
                onChange={(e) => setCriterioNombre(e.target.value)}
                aria-required="true"
                required
              />
            </div>

            {/* Severidad y Fecha Compromiso en 2 columnas */}
            <div className="two-col-grid-fields">
              <div className="form-group">
                <label htmlFor="hal-severidad" className="form-label">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>Nivel de Severidad</span>
                  <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <select
                  id="hal-severidad"
                  className="form-control"
                  value={severidad}
                  onChange={(e) => setSeveridad(e.target.value)}
                  aria-required="true"
                  required
                >
                  {SEVERIDADES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selector visual de fecha compromiso bloqueando fechas pasadas (min={hoyStr}) */}
              <div className="form-group">
                <label htmlFor="hal-fecha" className="form-label">
                  <Calendar size={16} aria-hidden="true" />
                  <span>Fecha Compromiso</span>
                  <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="hal-fecha"
                  type="date"
                  className="form-control"
                  min={hoyStr}
                  value={fechaCompromiso}
                  onChange={(e) => setFechaCompromiso(e.target.value)}
                  aria-required="true"
                  required
                  aria-describedby="hal-fecha-help"
                />
                <span id="hal-fecha-help" className="form-help">
                  Solo fechas a partir de hoy ({hoyStr})
                </span>
              </div>
            </div>

            {/* Responsable */}
            <div className="form-group">
              <label htmlFor="hal-resp" className="form-label">
                <User size={16} aria-hidden="true" />
                <span>Docente o Área Responsable</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="hal-resp"
                type="text"
                className="form-control"
                placeholder="Nombre del docente o coordinador auditado"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                aria-required="true"
                required
              />
            </div>

            {/* Descripción */}
            <div className="form-group">
              <label htmlFor="hal-desc" className="form-label">
                <span>Descripción Detallada del Hallazgo</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <textarea
                id="hal-desc"
                className="form-control"
                rows="3"
                placeholder="Describe los hechos verificados, evidencia física observada y desviación con respecto a la norma..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                aria-required="true"
                required
              />
            </div>

            {/* Acción correctiva */}
            <div className="form-group">
              <label htmlFor="hal-accion" className="form-label">
                <span>Acción Correctiva o Plan de Mitigación</span>
              </label>
              <textarea
                id="hal-accion"
                className="form-control"
                rows="2"
                placeholder="Estrategia planteada por el auditado para subsanar la no conformidad..."
                value={accionCorrectiva}
                onChange={(e) => setAccionCorrectiva(e.target.value)}
              />
            </div>

            {formError && (
              <div className="form-error" role="status" aria-live="polite" style={{ marginBottom: '14px' }}>
                <AlertTriangle size={15} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              {isEditing ? (
                <>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Guardar Cambios del Hallazgo</span>
                </>
              ) : (
                <>
                  <PlusCircle size={18} aria-hidden="true" />
                  <span>Registrar Hallazgo en el Sistema</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Resumen de Severidades y Clasificación ISO/CACEI */}
        <section className="card" aria-labelledby="guia-severidad-title">
          <div className="card-header">
            <h2 id="guia-severidad-title" className="card-title">
              <AlertTriangle size={20} aria-hidden="true" />
              <span>Niveles de Severidad Normativa</span>
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--status-danger-bg)', border: '1px solid var(--status-danger-border)' }}>
              <strong style={{ color: 'var(--status-danger-text)', display: 'block', fontSize: '0.92rem' }}>
                No Conformidad Mayor
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--status-danger-text)' }}>
                Ausencia total de un requisito obligatorio de la norma ISO 9001 o CACEI que compromete la calidad del programa o la integridad de los estudiantes.
              </p>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--status-warning-bg)', border: '1px solid var(--status-warning-border)' }}>
              <strong style={{ color: 'var(--status-warning-text)', display: 'block', fontSize: '0.92rem' }}>
                No Conformidad Menor
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--status-warning-text)' }}>
                Falla aislada o desvío procedural que no pone en riesgo sistémico la operación del proceso académico o administrativo.
              </p>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--status-info-bg)', border: '1px solid var(--status-info-border)' }}>
              <strong style={{ color: 'var(--status-info-text)', display: 'block', fontSize: '0.92rem' }}>
                Observación / Oportunidad de Mejora
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--status-info-text)' }}>
                Situación que cumple el estándar actual pero que presenta áreas de optimización para futuros ciclos de evaluación.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Listado de Hallazgos con Filtros */}
      <section className="card" aria-labelledby="listado-hallazgos-title">
        <div className="card-header">
          <h2 id="listado-hallazgos-title" className="card-title">
            <FileText size={20} aria-hidden="true" />
            <span>Listado de No Conformidades y Observaciones</span>
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Mostrando <strong>{hallazgosFiltrados.length}</strong> de {hallazgos.length}
          </span>
        </div>

        {/* Filtros */}
        <div className="filters-bar" style={{ padding: '12px', marginBottom: '16px' }}>
          <div className="filter-item" style={{ flex: '1.4' }}>
            <label htmlFor="search-hal" className="form-label">
              <Search size={15} aria-hidden="true" />
              <span>Buscar en Hallazgos</span>
            </label>
            <input
              id="search-hal"
              type="search"
              className="form-control"
              placeholder="Buscar por descripción, criterio o responsable..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="filter-item">
            <label htmlFor="filtro-sev" className="form-label">
              <Filter size={15} aria-hidden="true" />
              <span>Severidad</span>
            </label>
            <select
              id="filtro-sev"
              className="form-control"
              value={filtroSeveridad}
              onChange={(e) => setFiltroSeveridad(e.target.value)}
            >
              <option value="TODAS">Todas las Severidades</option>
              {SEVERIDADES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="filtro-estatus-hal" className="form-label">
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Estatus</span>
            </label>
            <select
              id="filtro-estatus-hal"
              className="form-control"
              value={filtroEstatus}
              onChange={(e) => setFiltroEstatus(e.target.value)}
            >
              <option value="TODOS">Todos los Estatus</option>
              <option value="Abierto">Abierto</option>
              <option value="En Seguimiento">En Seguimiento</option>
              <option value="Cerrado">Cerrado</option>
            </select>
          </div>
        </div>

        {/* Tabla de Hallazgos */}
        <div className="table-responsive" tabIndex="0" role="region" aria-label="Tabla de hallazgos registrados">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Folio</th>
                <th scope="col">Criterio y Auditoría</th>
                <th scope="col">Severidad</th>
                <th scope="col">Descripción y Acción</th>
                <th scope="col">Responsable</th>
                <th scope="col">Compromiso</th>
                <th scope="col">Estatus</th>
                <th scope="col" style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {hallazgosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '28px' }}>
                    No se encontraron hallazgos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                hallazgosFiltrados.map((item) => {
                  const parentAud = auditorias.find((a) => a.id === item.auditoriaId);
                  const isClosed = parentAud?.estatus === 'Cerrada';

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong style={{ color: 'var(--utsjr-navy)' }}>{item.id}</strong>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{item.criterioNombre}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {item.auditoriaTitulo}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={item.severidad} />
                      </td>
                      <td style={{ maxWidth: '320px' }}>
                        <div style={{ fontSize: '0.86rem', marginBottom: '4px' }}>
                          {item.descripcion}
                        </div>
                        {item.accionCorrectiva && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--utsjr-green-text)', fontWeight: 600 }}>
                            Acción: {item.accionCorrectiva}
                          </div>
                        )}
                      </td>
                      <td>{item.responsable}</td>
                      <td>
                        <span style={{ fontWeight: 700 }}>{item.fechaCompromiso}</span>
                      </td>
                      <td>
                        <StatusBadge status={item.estatus} />
                      </td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleEditar(item)}
                            title={isClosed ? 'Auditoría cerrada (edición bloqueada)' : 'Editar hallazgo'}
                            disabled={isClosed}
                            aria-label={`Editar hallazgo ${item.id}`}
                          >
                            <Edit3 size={14} aria-hidden="true" />
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => setHallazgoAEliminar(item)}
                            aria-label={`Eliminar hallazgo ${item.id}`}
                          >
                            <Trash2 size={14} aria-hidden="true" color="#B91C1C" />
                            <span style={{ color: '#B91C1C' }}>Eliminar</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Confirmación de eliminación de hallazgo */}
      <ConfirmModal
        isOpen={!!hallazgoAEliminar}
        title="¿Eliminar registro de hallazgo?"
        message={`Estás a punto de borrar definitivamente el hallazgo "${hallazgoAEliminar?.id}" (${hallazgoAEliminar?.criterioNombre}).`}
        confirmLabel="Sí, Eliminar Hallazgo"
        cancelLabel="Cancelar"
        variant="danger"
        onConfirm={handleEliminarConfirmado}
        onCancel={() => setHallazgoAEliminar(null)}
      />
    </div>
  );
}
