import React, { useEffect, useRef } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div
      className="toast-container"
      role="region"
      aria-label="Notificaciones del sistema"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type || 'info'}`} role="status" aria-live="polite">
          <div className="toast-content">
            {t.type === 'success' && (
              <CheckCircle2 size={20} color="#3F5219" aria-hidden="true" />
            )}
            {t.type === 'danger' && (
              <AlertCircle size={20} color="#7A2E1E" aria-hidden="true" />
            )}
            {t.type === 'warning' && (
              <AlertTriangle size={20} color="#7A2E1E" aria-hidden="true" />
            )}
            {(!t.type || t.type === 'info') && (
              <Info size={20} color="#2A2E23" aria-hidden="true" />
            )}
            <div>
              <span className="toast-title">{t.title}</span>
              <span>{t.message}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => removeToast(t.id)}
            aria-label={`Cerrar notificación: ${t.title}`}
          >
            <X size={16} aria-hidden="true" />
            <span className="sr-only">Cerrar</span>
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  const confirmBtnRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        confirmBtnRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-confirm-title"
        aria-describedby="modal-confirm-desc"
      >
        <div className="modal-header">
          <h2 id="modal-confirm-title" className="modal-title">
            <AlertTriangle
              size={22}
              color={variant === 'danger' ? '#7A2E1E' : '#2A2E23'}
              aria-hidden="true"
            />
            <span>{title}</span>
          </h2>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={onCancel}
            aria-label="Cerrar ventana modal"
          >
            <X size={18} aria-hidden="true" />
            <span>Cerrar</span>
          </button>
        </div>
        <div id="modal-confirm-desc" className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            <X size={16} aria-hidden="true" />
            <span>{cancelLabel}</span>
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            className={variant === 'danger' ? 'btn btn-danger' : 'btn btn-primary'}
            onClick={onConfirm}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
