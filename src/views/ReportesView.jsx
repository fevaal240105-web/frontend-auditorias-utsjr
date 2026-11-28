import React, { useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Download,
  Printer,
  Building2,
  CheckCircle2,
  AlertTriangle,
  FolderCheck,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { useApp } from '../context/AppContext';
import { fetchRemoteReportPdf } from '../services/api';
import { StatusBadge, ProgressBar } from '../components/common/StatusBadge';

export function ReportesView() {
  const { auditorias, evidencias, hallazgos, addToast } = useApp();

  const [auditoriaIdSeleccionada, setAuditoriaIdSeleccionada] = useState(
    auditorias[0]?.id || ''
  );
  const [generandoPdf, setGenerandoPdf] = useState(false);
  const [generandoExcel, setGenerandoExcel] = useState(false);

  const auditoriaActiva =
    auditorias.find((a) => a.id === auditoriaIdSeleccionada) || auditorias[0];

  const evidenciasDeAuditoria = evidencias.filter(
    (e) => e.auditoriaId === auditoriaActiva?.id
  );

  const hallazgosDeAuditoria = hallazgos.filter(
    (h) => h.auditoriaId === auditoriaActiva?.id
  );

  // Exportar PDF profesional UTSJR
const handleExportarPDF = () => {
  if (!auditoriaActiva) return;
  setGenerandoPdf(true);
  try {
    const doc = new jsPDF();
    // Encabezado RaNaLu Labs
    doc.setFillColor(42, 46, 35);
    doc.rect(0, 0, 210, 26, 'F');
    doc.setFillColor(135, 168, 61);
    doc.rect(0, 26, 210, 2.5, 'F');
    doc.setTextColor(230, 233, 215);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('SGAA UTSJR · RaNaLu Labs', 14, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Pequeños saltos, grandes soluciones', 14, 18);

    doc.setTextColor(24, 27, 20);
    doc.setFontSize(16);
    doc.text('Universidad Tecnológica de San Juan del Río', 14, 40);
    doc.setFontSize(12);
    doc.text('Reporte Ejecutivo de Auditoría Interna (ISO 9001 / CACEI)', 14, 48);
    doc.setDrawColor(135, 168, 61);
    doc.line(14, 52, 196, 52);
    doc.setFontSize(10);
    doc.text(`Fecha de emisión: ${new Date().toLocaleDateString('es-MX')}`, 14, 62);
    doc.text(`Auditoría: ${auditoriaActiva.nombre || auditoriaActiva.titulo || 'Auditoría Interna'}`, 14, 69);
    doc.text(`Área / Proceso: ${auditoriaActiva.area || auditoriaActiva.proceso || 'UTSJR'}`, 14, 76);
    doc.text(`Estado: ${auditoriaActiva.estado || 'Activa'}`, 14, 83);
    doc.save(`Reporte_${auditoriaActiva.id || 'Auditoria'}_UTSJR.pdf`);
  } catch (error) {
    console.error('Error al generar PDF:', error);
  } finally {
    setGenerandoPdf(false);
  }
};


  // Exportar Excel XLSX profesional
  const handleExportarExcel = () => {
    if (!auditoriaActiva) return;
    setGenerandoExcel(true);

    try {
      const wb = XLSX.utils.book_new();

      // Hoja 1: Resumen General
      const resumenData = [
        ['UNIVERSIDAD TECNOLÓGICA DE SAN JUAN DEL RÍO'],
        ['SISTEMA INSTITUCIONAL DE GESTIÓN DE AUDITORÍAS (SGAA)'],
        [''],
        ['Código Auditoría', auditoriaActiva.codigo],
        ['Título', auditoriaActiva.titulo],
        ['Programa', auditoriaActiva.programa],
        ['Norma', auditoriaActiva.norma],
        ['Estatus', auditoriaActiva.estatus],
        ['% Cumplimiento', `${auditoriaActiva.cumplimiento}%`],
        ['Auditor Líder', auditoriaActiva.auditorLider],
        ['Responsable Auditado', auditoriaActiva.responsableAuditado],
        ['Fecha de Generación', new Date().toISOString().slice(0, 10)],
      ];
      const wsResumen = XLSX.utils.aoa_to_sheet(resumenData);
      XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen Ejecutivo');

      // Hoja 2: Criterios
      const criteriosData = (auditoriaActiva.criterios || []).map((c) => ({
        Código: c.codigo,
        'Criterio / Requisito': c.nombre,
        Responsable: c.responsable,
        'Fecha Límite': c.fechaLimite,
        Resultado: c.estado,
      }));
      const wsCriterios = XLSX.utils.json_to_sheet(criteriosData);
      XLSX.utils.book_append_sheet(wb, wsCriterios, 'Criterios Evaluados');

      // Hoja 3: Hallazgos
      const hallazgosData = hallazgosDeAuditoria.map((h) => ({
        Folio: h.id,
        Severidad: h.severidad,
        Criterio: h.criterioNombre,
        Descripción: h.descripcion,
        'Acción Correctiva': h.accionCorrectiva,
        Responsable: h.responsable,
        'Fecha Compromiso': h.fechaCompromiso,
        Estatus: h.estatus,
      }));
      const wsHallazgos = XLSX.utils.json_to_sheet(hallazgosData);
      XLSX.utils.book_append_sheet(wb, wsHallazgos, 'Hallazgos y No Conf');

      // Hoja 4: Evidencias
      const evidenciasData = evidenciasDeAuditoria.map((e) => ({
        Folio: e.id,
        Archivo: e.archivo,
        Criterio: e.criterioNombre,
        Fecha: e.fecha,
        'Subido Por': e.subidoPor,
        Estado: e.estado,
        Observaciones: e.observacion,
      }));
      const wsEvidencias = XLSX.utils.json_to_sheet(evidenciasData);
      XLSX.utils.book_append_sheet(wb, wsEvidencias, 'Evidencias Recibidas');

      // Descargar archivo
      XLSX.writeFile(wb, `UTSJR_Auditoria_${auditoriaActiva.codigo}.xlsx`);
      addToast(
        'success',
        'Libro Excel Generado',
        `Archivo "${auditoriaActiva.codigo}.xlsx" listo con 4 hojas consolidadas.`
      );
    } catch {
      addToast('danger', 'Error al Generar Excel', 'No se pudo exportar la hoja de cálculo.');
    } finally {
      setGenerandoExcel(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">
            <FileSpreadsheet size={28} aria-hidden="true" />
            <span>Módulo de Reportes Ejecutivos</span>
          </h1>
          <p className="page-subtitle">
            Consolidación de auditorías académicas y administrativas con exportación en PDF y Excel (ISO 9001 / CACEI).
          </p>
        </div>

        {/* Acciones principales de exportación */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportarPDF}
            disabled={generandoPdf || !auditoriaActiva}
          >
            <Download size={16} aria-hidden="true" />
            <span>{generandoPdf ? 'Generando PDF...' : 'Descargar Reporte en PDF'}</span>
          </button>

          <button
            type="button"
            className="btn btn-success"
            onClick={handleExportarExcel}
            disabled={generandoExcel || !auditoriaActiva}
          >
            <FileSpreadsheet size={16} aria-hidden="true" />
            <span>{generandoExcel ? 'Preparando XLSX...' : 'Exportar Hoja a Excel'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary no-print"
            onClick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />
            <span>Imprimir</span>
          </button>
        </div>
      </header>

      {/* Selector de Auditoría a Consolidar */}
      <section className="card" style={{ marginBottom: '22px' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="reporte-auditoria-select" className="form-label">
            <Layers size={16} aria-hidden="true" />
            <span>Selecciona la Auditoría para Vista Previa y Consolidación</span>
          </label>
          <select
            id="reporte-auditoria-select"
            className="form-control"
            value={auditoriaIdSeleccionada}
            onChange={(e) => setAuditoriaIdSeleccionada(e.target.value)}
          >
            {auditorias.map((a) => (
              <option key={a.id} value={a.id}>
                {a.codigo} — {a.titulo} ({a.norma} | {a.programa})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Vista Previa de Resumen Consolidado */}
      {auditoriaActiva && (
        <article className="card" aria-labelledby="preview-report-title">
          {/* Encabezado Institucional UTSJR en reporte */}
          <div
            style={{
              padding: '20px',
              borderBottom: '2px solid var(--utsjr-navy)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  background: 'var(--utsjr-navy)',
                  color: '#FFFFFF',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Building2 size={32} aria-hidden="true" />
              </div>
              <div>
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: 'var(--utsjr-green-text)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  Universidad Tecnológica de San Juan del Río
                </span>
                <h2
                  id="preview-report-title"
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: 'var(--utsjr-navy)',
                    margin: '2px 0',
                  }}
                >
                  {auditoriaActiva.titulo}
                </h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Folio de Control: <strong>{auditoriaActiva.codigo}</strong> • Norma:{' '}
                  <strong>{auditoriaActiva.norma}</strong>
                </span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <StatusBadge status={auditoriaActiva.estatus} />
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Ciclo Evaluativo 2026
              </div>
            </div>
          </div>

          {/* Tarjetas de Resumen en 3 KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '14px',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Avance de Cumplimiento
              </div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--utsjr-navy)' }}>
                {auditoriaActiva.cumplimiento}%
              </div>
              <ProgressBar
                value={auditoriaActiva.cumplimiento}
                label={`Cumplimiento de ${auditoriaActiva.codigo}`}
              />
            </div>

            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--utsjr-green-soft)',
                border: '1px solid var(--utsjr-green)',
              }}
            >
              <div style={{ fontSize: '0.82rem', color: 'var(--utsjr-green-text)', fontWeight: 700 }}>
                Evidencias Registradas
              </div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--utsjr-green-text)' }}>
                {evidenciasDeAuditoria.length}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--utsjr-green-text)' }}>
                Documentos vinculados al expediente
              </div>
            </div>

            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                background:
                  hallazgosDeAuditoria.length > 0 ? 'var(--status-danger-bg)' : 'var(--bg-subtle)',
                border:
                  hallazgosDeAuditoria.length > 0
                    ? '1px solid var(--status-danger-border)'
                    : '1px solid var(--border-color)',
              }}
            >
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color:
                    hallazgosDeAuditoria.length > 0
                      ? 'var(--status-danger-text)'
                      : 'var(--text-secondary)',
                }}
              >
                No Conformidades / Hallazgos
              </div>
              <div
                style={{
                  fontSize: '1.7rem',
                  fontWeight: 800,
                  color:
                    hallazgosDeAuditoria.length > 0
                      ? 'var(--status-danger-text)'
                      : 'var(--text-primary)',
                }}
              >
                {hallazgosDeAuditoria.length}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {hallazgosDeAuditoria.length === 0
                  ? 'Sin desviaciones pendientes'
                  : 'Requieren seguimiento'}
              </div>
            </div>
          </div>

          {/* Sección de Criterios */}
          <h3
            style={{
              fontSize: '1.08rem',
              fontWeight: 800,
              color: 'var(--utsjr-navy)',
              marginBottom: '10px',
            }}
          >
            Detalle de Criterios y Atributos Auditados
          </h3>
          <div className="table-responsive" style={{ marginBottom: '24px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Código</th>
                  <th scope="col">Requisito / Criterio</th>
                  <th scope="col">Responsable de Entrega</th>
                  <th scope="col">Fecha Límite</th>
                  <th scope="col">Dictamen</th>
                </tr>
              </thead>
              <tbody>
                {(auditoriaActiva.criterios || []).map((crit) => (
                  <tr key={crit.id}>
                    <td>
                      <strong>{crit.codigo}</strong>
                    </td>
                    <td>{crit.nombre}</td>
                    <td>{crit.responsable}</td>
                    <td>{crit.fechaLimite}</td>
                    <td>
                      <StatusBadge status={crit.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sección de Hallazgos Vinculados */}
          <h3
            style={{
              fontSize: '1.08rem',
              fontWeight: 800,
              color: 'var(--utsjr-navy)',
              marginBottom: '10px',
            }}
          >
            No Conformidades de esta Auditoría
          </h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Folio</th>
                  <th scope="col">Severidad</th>
                  <th scope="col">Criterio</th>
                  <th scope="col">Descripción</th>
                  <th scope="col">Compromiso</th>
                  <th scope="col">Estatus</th>
                </tr>
              </thead>
              <tbody>
                {hallazgosDeAuditoria.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                      Excelente: No existen hallazgos abiertos ni no conformidades en esta auditoría.
                    </td>
                  </tr>
                ) : (
                  hallazgosDeAuditoria.map((h) => (
                    <tr key={h.id}>
                      <td>
                        <strong>{h.id}</strong>
                      </td>
                      <td>
                        <StatusBadge status={h.severidad} />
                      </td>
                      <td>{h.criterioNombre}</td>
                      <td>{h.descripcion}</td>
                      <td>{h.fechaCompromiso}</td>
                      <td>
                        <StatusBadge status={h.estatus} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>
      )}
    </div>
  );
}
