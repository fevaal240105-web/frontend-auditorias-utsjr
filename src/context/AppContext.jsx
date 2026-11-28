import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  checkServerHealth,
  fetchAuditorias,
  fetchEvidencias,
  fetchHallazgos,
  loginRequest,
  logoutStorage,
  saveLocalAuditorias,
  saveLocalEvidencias,
  saveLocalHallazgos,
} from '../services/api';
import { DEMO_USERS, ROLES } from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Autenticación & Usuario
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('utsjr_sgaa_user');
      return saved ? JSON.parse(saved) : DEMO_USERS[ROLES.ADMIN];
    } catch {
      return DEMO_USERS[ROLES.ADMIN];
    }
  });

  // Estado del servidor remoto / mock
  const [serverStatus, setServerStatus] = useState({
    online: false,
    message: 'Verificando conectividad con api-auditorias.onrender.com...',
    checkedAt: null,
  });

  // Datos principales
  const [auditorias, setAuditorias] = useState([]);
  const [evidencias, setEvidencias] = useState([]);
  const [hallazgos, setHallazgos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Toasts accesibles
  const [toasts, setToasts] = useState([]);

  const addToast = (type, title, message) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 5);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Comprobar estado de servidor
  const pingServer = async () => {
    const status = await checkServerHealth();
    setServerStatus(status);
    return status;
  };

  // Cargar datos
  const loadInitialData = async () => {
    setLoading(true);
    await pingServer();

    const [resAud, resEv, resHal] = await Promise.all([
      fetchAuditorias(),
      fetchEvidencias(),
      fetchHallazgos(),
    ]);

    setAuditorias(resAud.data);
    setEvidencias(resEv.data);
    setHallazgos(resHal.data);
    setLoading(false);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Guardar usuario en localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('utsjr_sgaa_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('utsjr_sgaa_user');
    }
  }, [user]);

  // Manejadores de autenticación
  const login = async ({ correo, password, rolSeleccionado }) => {
    const res = await loginRequest({ correo, password, rolSeleccionado });
    setUser(res.user);
    addToast(
      'success',
      'Sesión Iniciada con Éxito',
      `Bienvenido(a) ${res.user.nombre} (${res.user.rol}).`
    );
    return res;
  };

  const logout = () => {
    logoutStorage();
    setUser(null);
    addToast('info', 'Sesión Finalizada', 'Has cerrado sesión correctamente.');
  };

  const switchRole = (newRole) => {
    const targetUser = DEMO_USERS[newRole];
    if (targetUser) {
      setUser(targetUser);
      addToast(
        'info',
        'Rol Cambiado',
        `Ahora navegando con permisos de ${newRole}.`
      );
    }
  };

  // Mutaciones de Auditorías
  const updateAuditoriaStatus = (auditoriaId, newStatus) => {
    setAuditorias((prev) => {
      const updated = prev.map((aud) =>
        aud.id === auditoriaId ? { ...aud, estatus: newStatus } : aud
      );
      saveLocalAuditorias(updated);
      return updated;
    });
  };

  // Mutaciones de Evidencias
  const addEvidenciaLocal = (newEv) => {
    setEvidencias((prev) => {
      const updated = [newEv, ...prev];
      saveLocalEvidencias(updated);
      return updated;
    });
  };

  const updateEvidenciaStatus = (evidenciaId, nuevoEstado, obs) => {
    setEvidencias((prev) => {
      const updated = prev.map((item) =>
        item.id === evidenciaId
          ? {
              ...item,
              estado: nuevoEstado,
              observacion: obs !== undefined ? obs : item.observacion,
            }
          : item
      );
      saveLocalEvidencias(updated);
      return updated;
    });
  };

  const deleteEvidencia = (evidenciaId) => {
    setEvidencias((prev) => {
      const updated = prev.filter((item) => item.id !== evidenciaId);
      saveLocalEvidencias(updated);
      return updated;
    });
    addToast('info', 'Evidencia eliminada', 'El archivo ha sido retirado del repositorio.');
  };

  // Mutaciones de Hallazgos
  const addHallazgoLocal = (newHal) => {
    setHallazgos((prev) => {
      const updated = [newHal, ...prev];
      saveLocalHallazgos(updated);
      return updated;
    });
  };

  const updateHallazgoLocal = (hallazgoId, updatedFields) => {
    setHallazgos((prev) => {
      const updated = prev.map((h) =>
        h.id === hallazgoId ? { ...h, ...updatedFields } : h
      );
      saveLocalHallazgos(updated);
      return updated;
    });
  };

  const deleteHallazgo = (hallazgoId) => {
    setHallazgos((prev) => {
      const updated = prev.filter((h) => h.id !== hallazgoId);
      saveLocalHallazgos(updated);
      return updated;
    });
    addToast('info', 'Hallazgo eliminado', 'El registro de no conformidad fue removido.');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        serverStatus,
        pingServer,
        auditorias,
        evidencias,
        hallazgos,
        loading,
        toasts,
        addToast,
        removeToast,
        login,
        logout,
        switchRole,
        updateAuditoriaStatus,
        addEvidenciaLocal,
        updateEvidenciaStatus,
        deleteEvidencia,
        addHallazgoLocal,
        updateHallazgoLocal,
        deleteHallazgo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de un AppProvider');
  }
  return ctx;
}
