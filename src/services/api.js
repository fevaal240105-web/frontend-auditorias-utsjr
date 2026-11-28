import axios from 'axios';
import {
  DEMO_USERS,
  INITIAL_AUDITORIAS,
  INITIAL_EVIDENCIAS,
  INITIAL_HALLAZGOS,
  ROLES,
} from '../data/mockData';

export const API_BASE_URL = 'https://api-auditorias.onrender.com';

const STORAGE_KEYS = {
  AUDITORIAS: 'utsjr_sgaa_auditorias_v2',
  EVIDENCIAS: 'utsjr_sgaa_evidencias_v2',
  HALLAZGOS: 'utsjr_sgaa_hallazgos_v2',
  TOKEN: 'utsjr_sgaa_token_v1',
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocalAuditorias(data) {
  localStorage.setItem(STORAGE_KEYS.AUDITORIAS, JSON.stringify(data));
}

export function saveLocalEvidencias(data) {
  localStorage.setItem(STORAGE_KEYS.EVIDENCIAS, JSON.stringify(data));
}

export function saveLocalHallazgos(data) {
  localStorage.setItem(STORAGE_KEYS.HALLAZGOS, JSON.stringify(data));
}

/**
 * La API real de producción expone las auditorías con un esquema distinto
 * (p. ej. { id_auditoria, carrera, estado }). Esta función normaliza los
 * registros para que el resto de la aplicación (tablas, detallado, reportes,
 * PDF/Excel) funcione con UN único contrato estable.
 */
function mapProgramaFromCarrera(carrera) {
  const value = String(carrera || '').toLowerCase().trim();
  if (value.includes('tecnolog') || value.includes('ti') || value.includes('información') || value.includes('sistemas')) {
    return 'TI (Tecnologías de la Información)';
  }
  if (value.includes('mecatr')) return 'Mecatrónica';
  if (value.includes('administr')) return 'Administración';
  if (value.includes('mantenimiento') || value.includes('industr')) return 'Procesos Industriales';
  if (value.includes('energ')) return 'Energías Renovables';
  return carrera || 'TI (Tecnologías de la Información)';
}

function inferNorma(titulo) {
  const t = String(titulo || '').toLowerCase();
  if (t.includes('cacei')) return 'CACEI';
  return 'ISO 9001:2015';
}

// Criterios de muestra por norma para que el detalle de una auditoría traída
// de la API siempre tenga información evaluativa realista (ISO/CACEI UTSJR).
const CRITERIOS_CACEI = [
  {
    id: 'CRIT-API-C1',
    codigo: '3.1',
    nombre: '3.1 Perfil de Egreso y Atributos (CACEI)',
    estado: 'Cumple',
    responsable: 'Coordinación de Programa',
    fechaLimite: '2026-12-15',
  },
  {
    id: 'CRIT-API-C2',
    codigo: '3.2',
    nombre: '3.2 Plan de Estudios (CACEI)',
    estado: 'Pendiente',
    responsable: 'Coordinación de Programa',
    fechaLimite: '2026-12-15',
  },
  {
    id: 'CRIT-API-C3',
    codigo: '4.1',
    nombre: '4.1 Planta Académica y Certificaciones (CACEI)',
    estado: 'En Revisión',
    responsable: 'Departamento de Docencia',
    fechaLimite: '2026-12-20',
  },
];

const CRITERIOS_ISO = [
  {
    id: 'CRIT-API-I1',
    codigo: '7.5',
    nombre: '7.5 Información Documentada (ISO 9001)',
    estado: 'Cumple',
    responsable: 'Responsable del Área',
    fechaLimite: '2026-12-15',
  },
  {
    id: 'CRIT-API-I2',
    codigo: '8.5.1',
    nombre: '8.5.1 Control de Procesos Operacionales (ISO 9001)',
    estado: 'En Revisión',
    responsable: 'Responsable del Área',
    fechaLimite: '2026-12-18',
  },
  {
    id: 'CRIT-API-I3',
    codigo: '9.1.1',
    nombre: '9.1.1 Seguimiento y Medición (ISO 9001)',
    estado: 'Pendiente',
    responsable: 'Comité de Calidad',
    fechaLimite: '2026-12-22',
  },
];

export function normalizeApiAuditorias(items) {
  if (!Array.isArray(items)) return [];

  return items
    .map((raw, index) => {
      const titulo = raw?.titulo || raw?.nombre || `Auditoría UTSJR ${index + 1}`;
      const norma = raw?.norma || inferNorma(titulo);
      const estadoRaw = String(raw?.estado || raw?.estatus || 'En Proceso').trim();
      const id = String(raw?.id ?? raw?.id_auditoria ?? `API-${index + 1}`);
      const isCacei = norma === 'CACEI';

      return {
        id: `AUD-API-${id}`,
        codigo: raw?.codigo || `API-AUD-${String(id).padStart(3, '0')}`,
        titulo,
        programa: mapProgramaFromCarrera(raw?.carrera || raw?.programa),
        norma,
        estatus: estadoRaw, // Conserva el estatus que entrega la API (p. ej. Programada)
        fechaInicio: raw?.fechaInicio || '2026-10-01',
        fechaCierreProgramada: raw?.fechaCierreProgramada || '2026-12-20',
        auditorLider: raw?.auditorLider || 'Mtro. Carlos Alberto Hernández Vega',
        responsableAuditado: raw?.responsableAuditado || 'Área académica auditada',
        cumplimiento: Number.isFinite(raw?.cumplimiento)
          ? Math.max(0, Math.min(100, Math.round(raw.cumplimiento)))
          : estadoRaw.toLowerCase() === 'programada'
            ? 0
            : 45,
        criterios:
          Array.isArray(raw?.criterios) && raw.criterios.length > 0
            ? raw.criterios
            : isCacei
              ? CRITERIOS_CACEI.map((c) => ({ ...c, id: `${c.id}-${id}` }))
              : CRITERIOS_ISO.map((c) => ({ ...c, id: `${c.id}-${id}` })),
      };
    })
    .filter((item) => Boolean(item.titulo));
}

export function isValidAuditoria(item) {
  return Boolean(
    item &&
      typeof item.titulo === 'string' &&
      typeof item.codigo === 'string' &&
      Array.isArray(item.criterios)
  );
}

// Evidencias / hallazgos también defensivos: el backend remoto devuelve 404
// en esos endpoints hoy, por lo que se usa el respaldo mock de forma explícita.
function isValidEvidencia(item) {
  return Boolean(item && item.archivo && item.fecha && item.estado);
}

function isValidHallazgo(item) {
  return Boolean(item && item.id && item.criterioNombre && item.severidad);
}

export async function checkServerHealth() {
  try {
    const res = await apiClient.get('/', { timeout: 6000 });
    return {
      online: true,
      statusCode: res.status,
      message:
        typeof res.data === 'string'
          ? res.data
          : res.data?.message || res.data?.status || 'API REST en línea',
      checkedAt: new Date().toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  } catch (error) {
    return {
      online: false,
      statusCode: error?.response?.status || 0,
      message: 'Servidor remoto en reposo o sin respuesta. Modo demostración UTSJR activo.',
      checkedAt: new Date().toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  }
}

export async function loginRequest({ correo, password, rolSeleccionado }) {
  try {
    const res = await apiClient.post('/api/auth/login', {
      email: correo,
      correo,
      password,
      rol: rolSeleccionado,
    });
    const payload = res.data || {};
    if (payload.token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, payload.token);
    }
    const baseUser = DEMO_USERS[rolSeleccionado] || DEMO_USERS[ROLES.DOCENTE];
    return {
      source: 'api',
      user: {
        ...baseUser,
        ...(payload.user || {}),
        correo: payload.user?.correo || payload.user?.email || correo,
        rol: payload.user?.rol || rolSeleccionado,
      },
    };
  } catch {
    // Fallback inteligente UTSJR para demostraciones
    const preset = DEMO_USERS[rolSeleccionado] || DEMO_USERS[ROLES.DOCENTE];
    const nameFromEmail = correo
      .split('@')[0]
      .split('.')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    return {
      source: 'mock',
      user: {
        ...preset,
        nombre: correo === preset.correo ? preset.nombre : nameFromEmail || preset.nombre,
        correo,
        rol: rolSeleccionado,
      },
    };
  }
}

export function logoutStorage() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
}

export async function fetchAuditorias() {
  const localData = readStorage(STORAGE_KEYS.AUDITORIAS, INITIAL_AUDITORIAS).filter(
    isValidAuditoria
  );

  try {
    const res = await apiClient.get('/api/auditorias');
    const items = Array.isArray(res.data)
      ? res.data
      : res.data?.data || res.data?.auditorias;
    const normalized = normalizeApiAuditorias(items);

    if (normalized.length > 0) {
      saveLocalAuditorias(normalized);
      return { data: normalized, source: 'api' };
    }
    return { data: localData.length > 0 ? localData : INITIAL_AUDITORIAS, source: 'mock' };
  } catch {
    return {
      data: localData.length > 0 ? localData : INITIAL_AUDITORIAS,
      source: 'mock',
    };
  }
}

export async function fetchEvidencias() {
  const localData = readStorage(STORAGE_KEYS.EVIDENCIAS, INITIAL_EVIDENCIAS).filter(
    isValidEvidencia
  );
  try {
    const res = await apiClient.get('/api/evidencias');
    const items = Array.isArray(res.data)
      ? res.data
      : res.data?.data || res.data?.evidencias;
    const valid = Array.isArray(items) ? items.filter(isValidEvidencia) : [];
    if (valid.length > 0) {
      saveLocalEvidencias(valid);
      return { data: valid, source: 'api' };
    }
    return { data: localData.length > 0 ? localData : INITIAL_EVIDENCIAS, source: 'mock' };
  } catch {
    return {
      data: localData.length > 0 ? localData : INITIAL_EVIDENCIAS,
      source: 'mock',
    };
  }
}

export async function uploadEvidencia(payload, onProgress) {
  const formData = new FormData();
  formData.append('criterioId', payload.criterioId);
  formData.append('criterioNombre', payload.criterioNombre);
  formData.append('auditoriaId', payload.auditoriaId);
  formData.append('subidoPor', payload.subidoPor);
  if (payload.file) {
    formData.append('archivo', payload.file);
  }

  try {
    const res = await apiClient.post('/api/evidencias', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 12000,
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    if (onProgress) onProgress(100);
    return { source: 'api', data: res.data };
  } catch {
    // Simular barra de progreso fluida en modo demostración
    if (onProgress) {
      for (const pct of [25, 55, 82, 100]) {
        await new Promise((r) => setTimeout(r, 140));
        onProgress(pct);
      }
    }
    return {
      source: 'mock',
      data: {
        id: `EV-${Date.now().toString().slice(-5)}`,
        auditoriaId: payload.auditoriaId,
        criterioId: payload.criterioId,
        criterioNombre: payload.criterioNombre,
        archivo: payload.file.name,
        tamanoBytes: payload.file.size,
        fecha: new Date().toISOString().slice(0, 10),
        estado: 'Pendiente',
        subidoPor: payload.subidoPor,
        observacion:
          payload.observacion || 'Evidencia cargada y en espera de revisión.',
      },
    };
  }
}

export async function fetchHallazgos() {
  const localData = readStorage(STORAGE_KEYS.HALLAZGOS, INITIAL_HALLAZGOS).filter(
    isValidHallazgo
  );
  try {
    const res = await apiClient.get('/api/hallazgos');
    const items = Array.isArray(res.data)
      ? res.data
      : res.data?.data || res.data?.hallazgos;
    const valid = Array.isArray(items) ? items.filter(isValidHallazgo) : [];
    if (valid.length > 0) {
      saveLocalHallazgos(valid);
      return { data: valid, source: 'api' };
    }
    return { data: localData.length > 0 ? localData : INITIAL_HALLAZGOS, source: 'mock' };
  } catch {
    return {
      data: localData.length > 0 ? localData : INITIAL_HALLAZGOS,
      source: 'mock',
    };
  }
}

export async function createHallazgo(hallazgo) {
  try {
    const res = await apiClient.post('/api/hallazgos', hallazgo);
    if (res.data && (res.data.id || res.data._id)) {
      return {
        source: 'api',
        data: { ...hallazgo, id: res.data.id || res.data._id },
      };
    }
    return { source: 'mock', data: hallazgo };
  } catch {
    return { source: 'mock', data: hallazgo };
  }
}

export async function fetchRemoteReportPdf(auditoriaId) {
  try {
    const res = await apiClient.get('/api/reportes/pdf', {
      params: { auditoriaId },
      responseType: 'blob',
      timeout: 8000,
    });
    const contentType = res.headers['content-type'] || '';
    if (res.data && res.data.size > 100 && contentType.includes('pdf')) {
      return { ok: true, blob: res.data };
    }
    return { ok: false };
  } catch {
    return { ok: false };
  }
}
