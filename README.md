# Laboratorio SAP con React

Frontend educativo construido con React, TypeScript y Vite. Incluye un laboratorio de procesos SAP con datos simulados para practicar el trabajo de un analista en un laboratorio farmacéutico.

## Qué incluye

- Cockpit del flujo `Planificación → Compras → Calidad → Bodega → Producción → Ventas → Finanzas`.
- Vistas simuladas de MM, QM, PP, EWM, SD y FI/CO.
- Pantallas de alto nivel con transacción, cabecera, campos, pestañas, estados y flujo documental.
- Diez escenarios prácticos para analizar requerimientos e incidentes.
- Búsqueda simulada con resultados encontrados y estado sin resultados.
- Glosario de SOLPED, orden de compra, entrada de mercancías, lote, BOM, stock de calidad y otros conceptos.
- Diseño responsive con Bootstrap 5 y Bootstrap Icons cargados desde CDN.

## Requisitos

- Node.js instalado y disponible en el `PATH`.
- npm, incluido normalmente con Node.js.
- Conexión a internet para cargar Bootstrap, Bootstrap Icons y las fuentes desde CDN.

## Ejecutar localmente

```powershell
npm install
npm run dev
```

La aplicación quedará disponible en <http://127.0.0.1:5173/>.

## Validar el proyecto

```powershell
npm run lint
npm run build
```

## Estructura principal

- `src/App.tsx`: navegación, escenarios, pantallas SAP simuladas y datos educativos.
- `src/App.css`: diseño del laboratorio y las vistas de alto nivel.
- `src/index.css`: variables tipográficas y estilos globales.
- `index.html`: idioma, título y recursos CDN.

La interfaz es didáctica y no representa una conexión real con SAP ni reemplaza la configuración de un sistema productivo.
