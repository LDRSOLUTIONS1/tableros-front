# tableros-front — Guía de Proyecto (React 18 + MUI 7)

SPA administrativa y visualizadora de Tableros Power BI e importaciones de Excel. Consume `tableros-api` vía `REACT_APP_BACKEND_URL`.

## Stack Tecnológico
- **Core**: React `18.3.1` (Create React App / `react-scripts 5.0.1`), React Router DOM `v6`.
- **UI**: Material UI `v7` (`@mui/material`), `@mui/x-data-grid v8`, `@toolpad/core` (`AppProvider`, `DashboardLayout`), `@mui/icons-material`.
- **Formularios / Datos / Alertas**: `react-hook-form` (estándar para formularios nuevos), `axios`, `sweetalert2`, `chart.js` / `react-chartjs-2`, `xlsx`.

## Estructura del Proyecto (`src/`)
```text
src/
├── AdminApp.js               # Árbol raíz de Context Providers (envuelve AppRouter)
├── Config/
│   ├── Axios.js              # Instancia axios con baseURL y withCredentials: true
│   ├── Service.js            # Wrappers: MethodGet (default), MethodGetPDF, MethodPost, MethodPut, MethodDelete
│   ├── TokenAuth.js          # Inyecta header Authorization: Bearer <token>
│   └── ImageHeaders.js       # Headers multipart/form-data (usar SOLO al subir archivos/FormData)
├── Types/Index.js            # Constantes de acciones para los reducers (GET_*, ADD_*, SHOW_*, EDIT_*)
├── Context/<Modulo>/         # 3 archivos por módulo: <M>Context.js, <M>Reducer.js, <M>State.js
├── Moduls/<Modulo>/          # NOTA: carpeta existente escrita "Moduls" (no renombrar). Página principal + Add/Edit Dialogs
├── Components/
│   ├── Layout/               # Layout.js, Header.js (menú MODULOS + Toolpad), LogoDinamico.js, NoResultados.js
│   ├── Loading/              # LoadingComponent.js
│   ├── Tables/Table<M>.js    # MUI DataGrid v8 en español (esES) con toolbar y acciones por rol
│   └── Modals/ModalDetalle<M>.js # Diálogos de detalle / asignación
├── Routes/                   # AppRouter.js + PrivateRouter.js + rutas por rol (SuperAdmin, Admin, Limitado, Consultor)
└── Utils/
    ├── roles.js              # ROLES, getRolNombre, isRol, tienePermisoMenu, PERMISOS_POR_ROL_MENU
    ├── EstadoChip.js         # Chip visual para estado (1=Inactivo, 2=Activo)
    └── dateFormatter.js      # Formateo es-MX de fechas ISO / SQL
```

> **Nota sobre nombres existentes**: algunas carpetas actuales tienen tildes (`Categorías`, `Administración`, `AdministraciónPaginas`) y `src/Moduls/`. Respetar las rutas exactas al importar código existente, pero **para módulos nuevos usar nombres ASCII en PascalCase sin tildes** (ej. `Reportes`, `Context/Reportes/`, `Moduls/Reportes/`).

## Roles, Permisos y Menú
- `role_id` en `localStorage` (`"1"` Super Admin, `"2"` Admin, `"3"` Limitado, `"4"` Consultor).
- **Rutas por rol**: `AppRouter.js` selecciona `SuperAdminRoutes`, `AdminRoutes`, `LimitadoRoutes` o `ConsultorRoutes`.
- **Menú lateral**: definido en `MODULOS` dentro de `src/Components/Layout/Header.js` y filtrado por `PERMISOS_POR_ROL_MENU` en `src/Utils/roles.js`.
- **Solo lectura (Consultor)**: ocultar botones de crear y editar cuando `role_id === "4"` (preferir helper `isRol(role_id, [1, 2])`).

## Convenciones Clave
- **UI**: MUI v7 `Grid` usa prop `size={12}` (Grid v2 API, no `item xs={12}`).
- **DataGrid**: importar `esES` de `@mui/x-data-grid/locales`, usar `EstadoChip` para columna `estado` y `dateFormatter` para fechas.
- **Estado y API**: usar `MethodGet`, `MethodPost`, `MethodPut`, `MethodDelete` de `src/Config/Service.js`; manejar errores `422` y mensajes con SweetAlert2.
- **Formularios**: usar `react-hook-form` (`register` para `TextField`, `Controller` para `select`/MUI controlados) y cerrar el modal solo cuando la petición tenga éxito (o retornar promesa booleana desde el State).

## Qué Compone un Módulo Nuevo (Guías Detalladas en `.agents/`)
Antes de crear un módulo nuevo o modificar arquitectura, leer:
- **Crear módulo completo (10 pasos)**: [crear-modulo-front](.agents/skills/crear-modulo-front/SKILL.md).
- **Reglas detalladas y mejores prácticas**: [arquitectura-y-practicas.md](.agents/rules/arquitectura-y-practicas.md).

## Verificación
```sh
npm run build
npm test -- --watchAll=false
```
