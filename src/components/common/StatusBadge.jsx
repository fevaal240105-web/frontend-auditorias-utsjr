import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  HelpCircle,
  FileCheck2,
} from 'lucide-react';

export function StatusBadge({ status, size = 'md' }) {
  const norm = (status || '').toLowerCase();

  // Estados de Evidencias / Auditorías / Criterios
  if (norm.includes('aprobado') || norm.includes('cumple') || norm.includes('cerrad')) {
    return (
      <span className="status-badge success" role="status">
        <CheckCircle2 size={15} aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (norm.includes('pendiente') || norm.includes('proceso')) {
    return (
      <span className="status-badge warning" role="status">
        <Clock size={15} aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (norm.includes('revisión') || norm.includes('revision') || norm.includes('seguimiento')) {
    return (
      <span className="status-badge info" role="status">
        <FileCheck2 size={15} aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (
    norm.includes('no conformidad') ||
    norm.includes('rechazad') ||
    norm.includes('abierto') ||
    norm.includes('mayor')
  ) {
    return (
      <span className="status-badge danger" role="status">
        <AlertTriangle size={15} aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (norm.includes('observación') || norm.includes('observacion') || norm.includes('mejora')) {
    return (
      <span className="status-badge warning" role="status">
        <HelpCircle size={15} aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span className="status-badge neutral" role="status">
      <Clock size={15} aria-hidden="true" />
      <span>{status || 'Sin estado'}</span>
    </span>
  );
}

export function ProgressBar({ value = 0, label, color = 'green' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      className="progress-wrapper"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label={label || `Progreso del ${clamped}%`}
    >
      <div className="progress-track">
        <div
          className={`progress-fill ${color === 'navy' ? 'navy' : ''}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="progress-text">{clamped}%</span>
    </div>
  );
}
