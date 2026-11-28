# SGAA UTSJR — Sistema Web de Gestión y Automatización de Auditorías Académicas y Administrativas

![Estado del proyecto](https://img.shields.io/badge/estado-producci%C3%B3n-008F39)
![Stack](https://img.shields.io/badge/stack-React%20%2B%20Vite-0A2E5C)
![Accesibilidad](https://img.shields.io/badge/WCAG-2.2%20AA-0A2E5C)

Sistema institucional de la **Universidad Tecnológica de San Juan del Río (UTSJR)** para planear, ejecutar y dar seguimiento a auditorías académicas y administrativas bajo los marcos normativos **ISO 9001:2015** y **CACEI**. Centraliza criterios de evaluación, cargas de evidencia, no conformidades y reportes ejecutivos con trazabilidad completa.

La interfaz aplica la identidad oficial **RaNaLu Labs**: Bosque Oscuro `#2A2E23`, Noche Profunda `#1E2119`, Verde Lima `#87A83D`, Crema Orgánico `#E6E9D7` y Salvia `#A8BB9A`, con tipografías Orbitron (marca, títulos y KPIs) y Poppins (interfaz), manteniendo contraste WCAG 2.2 AA verificado con Lighthouse 100/100 en accesibilidad.

- 🔗 **Demo en vivo (Vercel):** https://frontend-auditorias-utsjr.vercel.app
- 📦 **Repositorio:** https://github.com/fevaal240105-web/frontend-auditorias-utsjr
- 🌐 **API REST:** https://api-auditorias.onrender.com

---

## Funcionalidades

| Módulo | Ruta | Descripción |
|---|---|---|
| Inicio de sesión | `/login` | Validación de correo institucional `@utsjr.edu.mx`, selector de rol (RBAC) y credenciales demo. |
| Panel Principal | `/dashboard` | KPIs de auditorías, evidencias, hallazgos y cumplimiento; accesos directos a criterios pendientes. |
| Auditorías | `/auditorias` | Tabla maestra con folios institucionales, filtros por programa, norma y estatus, y detalle de criterios. |
| Gestor de Evidencias | `/evidencias` | Carga por arrastrar y soltar (`.pdf`, `.docx`, `.xlsx`, máx. 10 MB), progreso, dictamen e historial. |
| Control de Hallazgos | `/hallazgos` | Registro de no conformidades (mayor, menor, observación), severidad, fecha compromiso y seguimiento. |
| Reportes Ejecutivos | `/reportes` | Vista consolidada con exportación funcional a PDF y Excel generada en cliente. |

### Características transversales

- **Diseño responsivo mobile-first:** sidebar fija de 260px en escritorio y drawer con overlay en tabletas/móviles; tablas con scroll táctil; grids fluidos `auto-fit`.
- **Accesibilidad WCAG 2.2 AA:** skip link, foco visible de 3px, navegación por teclado, cierre con `Escape`, `aria-live`, `aria-pressed`, doble codificación (icono + borde + texto) en estados, contraste verificado y soporte para `prefers-reduced-motion`.
- **Control de tamaño de texto:** `A-` (90%), `A` (100%) y `A+` (115%) con preferencia persistida en `localStorage`.
- **Integración resilicente:** consume la API remota y aplica un fallback inteligente con datos mock realistas de ISO 9001/CACEI cuando un endpoint no responde.

---

## Stack tecnológico

- **React 18** + **Vite 6** + **React Router DOM**
- **Axios** para consumo de API REST
- **lucide-react** para iconografía (siempre acompañada de texto/etiqueta accesible)
- **jsPDF / jspdf-autotable** y **xlsx** para exportaciones en cliente
- **CSS3 puro** (variables, Grid, Flexbox, media queries, `:focus-visible`, `:has()`), sin framework de estilos
- Despliegue en **Vercel** con SPA rewrites en `vercel.json`

---

## Puesta en marcha

```bash
# Clonar e instalar
git clone https://github.com/fevaal240105-web/frontend-auditorias-utsjr.git
cd frontend-auditorias-utsjr
npm install

# Desarrollo
npm run dev          # http://localhost:5173

# Producción
npm run build        # genera dist/
npm run preview
```

---

## Estructura del proyecto

```text
frontend-auditorias-utsjr/
├── index.html                  # Entrada HTML del app React (Vite)
├── package.json
├── vite.config.js              # Configuración Vite + división de bundles
├── vercel.json                 # Rewrites SPA hacia /index.html
├── .gitignore
├── src/
│   ├── main.jsx                # Punto de entrada React + BrowserRouter
│   ├── App.jsx                 # Rutas públicas y protegidas
│   ├── index.css               # Paleta UTSJR, foco, reduced motion
│   ├── styles/
│   │   ├── layout.css          # Sidebar, header, drawer, breadcrumbs
│   │   └── components.css      # KPIs, tablas, formularios, badges, login
│   ├── components/
│   │   ├── layout/             # Header, Sidebar, Layout
│   │   └── common/             # StatusBadge, ProgressBar, toasts, modales
│   ├── context/AppContext.jsx  # Estado global, RBAC y persistencia
│   ├── hooks/useTextScale.js   # Escalado accesible de texto
│   ├── services/api.js         # Axios + normalización + fallback mock
│   ├── data/mockData.js        # Datos demo UTSJR (ISO 9001 / CACEI)
│   └── views/                  # Las 6 pantallas del sistema
├── prototipo-html-css/         # Prototipo estático, sin frameworks ni build
│   ├── styles.css              # Guía de estilo institucional compartida
│   ├── index.html              # Login
│   ├── dashboard.html          # Panel Principal
│   ├── auditorias.html         # Auditorías
│   ├── evidencias.html         # Gestor de Evidencias
│   ├── hallazgos.html          # Control de Hallazgos
│   └── reportes.html           # Reportes Ejecutivos
└── dist/                       # Build de producción (generado, ignorado en Git)
```

### Prototipo HTML/CSS

La carpeta `prototipo-html-css/` reproduce los diseños y la guía de estilo en **HTML5 semántico y CSS3 puro** (sin React, sin dependencias y sin compilación). Se abre con doble clic en cualquier navegador; sus páginas están enlazadas entre sí y reproducen el drawer móvil, el escalado de texto con `:has()`, las insignias con doble codificación y las descargas locales de PDF/Excel mediante data URIs.

---

## Credenciales de demostración

> ⚠️ Son cuentas **ficticias** incluidas en el frontend para pruebas y demostraciones. No son credenciales reales ni seguras: en un entorno productivo la autenticación debe residir en el backend (JWT/HTTPS) y estas contraseñas demo deben eliminarse.

| Rol (RBAC) | Correo institucional | Contraseña |
|---|---|---|
| Administrador | `laura.mendoza@utsjr.edu.mx` | `Auditoria2026!` |
| Auditor Líder/Interno | `carlos.hernandez@utsjr.edu.mx` | `Auditoria2026!` |
| Docente/Auditado | `sofia.ramirez@utsjr.edu.mx` | `Auditoria2026!` |

El selector de rol precarga cada cuenta. También es posible usar cualquier correo con dominio `@utsjr.edu.mx` y cualquier contraseña: la app entra en modo demostración cuando la API de autenticación no responde.

---

## API REST

Base URL: `https://api-auditorias.onrender.com`

| Endpoint | Uso en la app |
|---|---|
| `GET /` | Verificación de estado del servidor (indicador de la barra lateral). |
| `POST /api/auth/login` | Autenticación; si falla, fallback demo. |
| `GET /api/auditorias` | Listado principal (normalizado al esquema interno). |
| `GET/POST /api/evidencias` | Consulta y carga de evidencias. |
| `GET/POST /api/hallazgos` | Registro y seguimiento de no conformidades. |
| `GET /api/reportes/pdf` | Intento de descarga remota; si no retorna PDF binario, se genera con jsPDF. |

La capa `src/services/api.js` valida la forma de cada respuesta: si un endpoint devuelve error o datos incompatibles, se activan los datos mock de la UTSJR para mantener la interfaz 100 % funcional.

---

## Despliegue

El repositorio está enlazado con **Vercel**. Cada push a `main` dispara un deployment de producción en https://frontend-auditorias-utsjr.vercel.app. `vercel.json` redirige todas las rutas a `/index.html` para soportar React Router en recargas y accesos directos.

---

*Proyecto desarrollado con fines de demostración institucional para la UTSJR · 2026.*

---

> **CI/CD activo:** este repositorio está enlazado con Vercel; cada push a `main` genera un deployment automático en https://frontend-auditorias-utsjr.vercel.app.

