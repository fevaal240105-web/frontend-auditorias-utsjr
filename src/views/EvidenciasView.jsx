import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FolderUp,
  UploadCloud,
  FileText,
  FileCheck2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
  FileSpreadsheet,
  Layers,
  Paperclip,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { uploadEvidencia } from '../services/api';
import { StatusBadge, ProgressBar } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/Feedback';
import { ROLES } from '../data/mockData';

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'xlsx'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB exactos

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '0 B';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function EvidenciasView() {
  const { auditorias, evidencias, addEvidenciaLocal, deleteEvidencia, updateEvidenciaStatus, user, addToast } = useApp();
  const [searchParams] = useSearchParams();
  const criterioParam = searchParams.get('criterioId');

  // Obtener lista consolidada de criterios
  const listaCriterios = useMemo(() => {
    return auditorias.flatMap((aud) =>
      (aud.criterios || []).map((crit) => ({
        id: crit.id,
        nombre: crit.nombre,
        auditoriaId: aud.id,
        auditoriaTitulo: aud.titulo,
        norma: aud.norma,
      }))
    );
  }, [auditorias]);

  const [criterioSeleccionado, setCriterioSeleccionado] = useState(
    criterioParam || (listaCriterios[0]?.id || '')
  );

  useEffect(() => {
    if (criterioParam) {
      setCriterioSeleccionado(criterioParam);
    }
  }, [criterioParam]);

  // Drag & drop estado
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [observacion, setObservacion] = useState('');

  // Confirmación eliminar
  const [evidenciaAEliminar, setEvidenciaAEliminar] = useState(null);

  const fileInputRef = useRef(null);

  const canReview = user?.rol === ROLES.ADMIN || user?.rol === ROLES.AUDITOR;

  // Validación estricta de archivos
  const validateAndSetFile = (file) => {
    setFileError('');
    if (!file) return;

    const extension = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFileError(
        `Tipo de archivo no permitido (.${extension}). Solo se admiten archivos .pdf, .docx y .xlsx.`
      );
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_BYTES) {
      setFileError(
        `El archivo excede el límite permitido de 10 MB (Tamaño actual: ${formatFileSize(file.size)}).`
      );
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  // Enviar archivo
  const handleSubmitEvidencia = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setFileError('Debes seleccionar o arrastrar un archivo válido (.pdf, .docx o .xlsx).');
      return;
    }

    const criterioObj = listaCriterios.find((c) => c.id === criterioSeleccionado) || listaCriterios[0];
    if (!criterioObj) {
      setFileError('Debes seleccionar un criterio válido.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      const res = await uploadEvidencia(
        {
          criterioId: criterioObj.id,
          criterioNombre: criterioObj.nombre,
          auditoriaId: criterioObj.auditoriaId,
          subidoPor: user?.nombre || 'Docente UTSJR',
          observacion: observacion.trim(),
          file: selectedFile,
        },
        (progress) => {
          setUploadProgress(progress);
        }
      );

      addEvidenciaLocal(res.data);
      addToast(
        'success',
        'Evidencia Cargada',
        `El archivo "${selectedFile.name}" ha sido enviado y registrado exitosamente.`
      );

      // Limpiar formulario
      setSelectedFile(null);
      setObservacion('');
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      addToast(
        'danger',
        'Error de Carga',
        'No se pudo completar la carga del archivo. Intenta nuevamente.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleEliminarEvidencia = () => {
    if (!evidenciaAEliminar) return;
    deleteEvidencia(evidenciaAEliminar.id);
    setEvidenciaAEliminar(null);
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">
            <FolderUp size={28} aria-hidden="true" />
            <span>Gestor Integral de Evidencias</span>
          </h1>
          <p className="page-subtitle">
            Carga de documentación académica y administrativa bajo normas ISO 9001:2015 y CACEI.
          </p>
        </div>
      </header>

      {/* Grid de 2 columnas: Carga de archivo y Estado de criterios */}
      <div className="grid-sidebar-layout" style={{ marginBottom: '28px' }}>
        {/* Formulario Drag & Drop */}
        <section className="card" aria-labelledby="form-upload-title">
          <div className="card-header">
            <h2 id="form-upload-title" className="card-title">
              <UploadCloud size={20} aria-hidden="true" />
              <span>Cargar Nueva Evidencia</span>
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Límite máx. 10 MB
            </span>
          </div>

          <form onSubmit={handleSubmitEvidencia}>
            {/* Selector de criterio */}
            <div className="form-group">
              <label htmlFor="selector-criterio" className="form-label">
                <Layers size={16} aria-hidden="true" />
                <span>Criterio / Requisito Evaluado</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="selector-criterio"
                className="form-control"
                value={criterioSeleccionado}
                onChange={(e) => setCriterioSeleccionado(e.target.value)}
                aria-required="true"
                required
              >
                {listaCriterios.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({c.norma}) — {c.auditoriaTitulo}
                  </option>
                ))}
              </select>
            </div>

            {/* Zona Interactiva Drag & Drop */}
            <div className="form-group">
              <label className="form-label">
                <Paperclip size={16} aria-hidden="true" />
                <span>Archivo de Evidencia (.pdf, .docx, .xlsx)</span>
                <span className="required-mark" aria-hidden="true">*</span>
              </label>

              <div
                className={`dropzone ${isDragging ? 'dragging' : ''} ${fileError ? 'has-error' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                tabIndex="0"
                role="button"
                aria-describedby="dropzone-help dropzone-help-keyboard"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <div className="dropzone-icon" aria-hidden="true">
                  <UploadCloud size={28} aria-hidden="true" />
                </div>
                <div style={{ fontWeight: 700, color: 'var(--utsjr-navy)' }}>
                  Arrastra y suelta tu archivo aquí, o haz clic para explorar
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }} id="dropzone-help">
                  Formatos admitidos: <strong>.PDF, .DOCX, .XLSX</strong> (Máximo 10 MB)
                </div>
                <span id="dropzone-help-keyboard" className="sr-only">
                  Presiona Enter o barra espaciadora para seleccionar un archivo.
                </span>

                <input
                  ref={fileInputRef}
                  id="evidencia-file-input"
                  type="file"
                  aria-label="Archivo de evidencia: selecciona un documento PDF, DOCX o XLSX de hasta 10 MB"
                  aria-describedby="selector-criterio"
                  accept=".pdf,.docx,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </div>

              {/* Vista previa con peso en tiempo real */}
              {selectedFile && (
                <div className="file-preview-box" role="status">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileCheck2 size={24} color="#3F5219" aria-hidden="true" />
                    <div>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)', display: 'block' }}>
                        {selectedFile.name}
                      </strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--utsjr-green-text)', fontWeight: 700 }}>
                        Peso detectado: {formatFileSize(selectedFile.size)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    aria-label={`Quitar archivo ${selectedFile.name}`}
                  >
                    <X size={15} aria-hidden="true" />
                    <span>Quitar</span>
                  </button>
                </div>
              )}

              {fileError && (
                <div className="form-error" role="status" aria-live="polite" style={{ marginTop: '8px' }}>
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>

            {/* Observaciones complementarias */}
            <div className="form-group">
              <label htmlFor="ev-observacion" className="form-label">
                <FileText size={16} aria-hidden="true" />
                <span>Comentarios u Observaciones de Entrega</span>
              </label>
              <textarea
                id="ev-observacion"
                className="form-control"
                rows="2"
                placeholder="Indica folios, contexto o notas relevantes para el auditor..."
                value={observacion}
                onChange={(e) => setObservacion(e.target.value)}
              />
            </div>

            {/* Barra de progreso al enviar */}
            {isUploading && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <span>Subiendo evidencia y calculando hash...</span>
                  <strong>{uploadProgress}%</strong>
                </div>
                <ProgressBar value={uploadProgress} label="Progreso de envío de evidencia" />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
              disabled={isUploading || !selectedFile}
            >
              <FolderUp size={18} aria-hidden="true" />
              <span>{isUploading ? 'Transmitiendo Archivo...' : 'Enviar Evidencia a Revisión'}</span>
            </button>
          </form>
        </section>

        {/* Criterios Seleccionables y Guía Normativa */}
        <section className="card" aria-labelledby="guia-normativa-title">
          <div className="card-header">
            <h2 id="guia-normativa-title" className="card-title">
              <FileSpreadsheet size={20} aria-hidden="true" />
              <span>Requisitos de Evidencias (CACEI / ISO 9001)</span>
            </h2>
          </div>

          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
            Asegúrate de que cada documento contenga:
            <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
              <li>Encabezado oficial con logotipos institucionales vigentes de la UTSJR.</li>
              <li>Firmas de autorización digital o autógrafa de los responsables de academia.</li>
              <li>Versión documental registrada bajo el código de control del SGC.</li>
            </ul>
          </div>

          <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--utsjr-navy)', marginBottom: '10px' }}>
            Criterios Registrados en Auditorías Activas
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
            {listaCriterios.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCriterioSeleccionado(c.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: criterioSeleccionado === c.id ? '2px solid var(--utsjr-navy)' : '1px solid var(--border-color)',
                  background: criterioSeleccionado === c.id ? 'var(--utsjr-navy-soft)' : '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--utsjr-navy)' }}>
                  {c.nombre}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {c.auditoriaTitulo}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Tabla Inferior: Historial de Entregas */}
      <section className="card" aria-labelledby="historial-entregas-title">
        <div className="card-header">
          <h2 id="historial-entregas-title" className="card-title">
            <FileCheck2 size={20} aria-hidden="true" />
            <span>Historial de Entregas de Evidencias</span>
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Total registradas: <strong>{evidencias.length}</strong>
          </span>
        </div>

        <div className="table-responsive" tabIndex="0" role="region" aria-label="Historial de evidencias entregadas">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Archivo</th>
                <th scope="col">Criterio Relacionado</th>
                <th scope="col">Fecha</th>
                <th scope="col">Peso</th>
                <th scope="col">Subido Por</th>
                <th scope="col">Estado</th>
                <th scope="col" style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {evidencias.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '28px' }}>
                    Aún no se han registrado evidencias para las auditorías.
                  </td>
                </tr>
              ) : (
                evidencias.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={18} color="#2A2E23" aria-hidden="true" />
                        <div>
                          <strong>{item.archivo}</strong>
                          {item.observacion && (
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                              Nota: {item.observacion}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{item.criterioNombre}</td>
                    <td>{item.fecha}</td>
                    <td>{formatFileSize(item.tamanoBytes)}</td>
                    <td>{item.subidoPor}</td>
                    <td>
                      <StatusBadge status={item.estado} />
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        {/* Auditores y Administradores pueden cambiar estado de evidencia */}
                        {canReview && (
                          <>
                            {item.estado !== 'Aprobado' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={() => updateEvidenciaStatus(item.id, 'Aprobado')}
                                aria-label={`Aprobar evidencia ${item.archivo}`}
                              >
                                <CheckCircle2 size={14} aria-hidden="true" />
                                <span>Aprobar</span>
                              </button>
                            )}
                            {item.estado !== 'No Conformidad' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => updateEvidenciaStatus(item.id, 'No Conformidad')}
                                aria-label={`No Conf.: marcar no conformidad de ${item.archivo}`}
                              >
                                <AlertCircle size={14} aria-hidden="true" />
                                <span>No Conf.</span>
                              </button>
                            )}
                          </>
                        )}

                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => setEvidenciaAEliminar(item)}
                          aria-label={`Eliminar evidencia ${item.archivo}`}
                        >
                          <Trash2 size={14} aria-hidden="true" color="#7A2E1E" />
                          <span style={{ color: '#7A2E1E' }}>Eliminar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal de confirmación para eliminar evidencia */}
      <ConfirmModal
        isOpen={!!evidenciaAEliminar}
        title="¿Eliminar esta evidencia?"
        message={`Estás a punto de retirar permanentemente el archivo "${evidenciaAEliminar?.archivo}". Esta acción quedará registrada en la bitácora de auditoría.`}
        confirmLabel="Sí, Eliminar Evidencia"
        cancelLabel="Cancelar"
        variant="danger"
        onConfirm={handleEliminarEvidencia}
        onCancel={() => setEvidenciaAEliminar(null)}
      />
    </div>
  );
}
