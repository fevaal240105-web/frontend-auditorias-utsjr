import { useCallback, useEffect, useState } from 'react';

export const TEXT_SCALES = {
  small: '90%',
  normal: '100%',
  large: '115%',
};

const STORAGE_KEY = 'utsjr_sgaa_text_scale';
const VALID_SCALES = Object.keys(TEXT_SCALES);

function readStoredScale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return VALID_SCALES.includes(stored) ? stored : 'normal';
  } catch {
    return 'normal';
  }
}

/**
 * Escalado de texto accesible (WCAG 2.2 AA — 1.4.4 Redimensionamiento del texto):
 * aplica font-size en el elemento raíz <html> en % relativo para que todas las
 * unidades rem de la aplicación se redimensionen de forma fluida.
 */
export function useTextScale() {
  const [scale, setScaleState] = useState(() => readStoredScale());

  useEffect(() => {
    document.documentElement.style.fontSize = TEXT_SCALES[scale];
    document.documentElement.setAttribute('data-text-scale', scale);
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [scale]);

  const setScale = useCallback((next) => {
    if (!VALID_SCALES.includes(next)) return;
    setScaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* almacenamiento no disponible: la preferencia vive solo en la sesión */
    }
  }, []);

  return { scale, setScale, scales: TEXT_SCALES };
}
