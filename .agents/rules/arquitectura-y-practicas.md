---
trigger: model_decision
description: >-
  Consultar al modificar componentes, contextos, rutas, tablas MUI DataGrid,
  formularios o llamadas API en tableros-front para mantener consistencia,
  control por rol y mejores prácticas de React 18 / MUI 7.
---

# Arquitectura y Mejores Prácticas — `tableros-front`

## 1. Arquitectura de Estado (Context + Reducer + State)
- Cada módulo de dominio posee su carpeta en `src/Context/<Modulo>/` con 3 archivos:
  - `<Modulo>Context.js`: `createContext()`.
  - `<Modulo>Reducer.js`: función pura que maneja las acciones definidas en `src/Types/Index.js`.
  - `<Modulo>State.js`: `useReducer`, funciones async de consumo API y `<Modulo>Context.Provider`.
- Todos los `*State` providers se montan en `src/AdminApp.js` envolviendo `<AppRouter />`.
- **Buenas prácticas en `*State.js` nuevos**:
  - Usar `async/await` y **retornar `true`/`false`** en funciones de creación/edición para que el modal solo se cierre si la petición fue exitosa (patrón usado en `AdministraciónPaginasState::AssignPermissions` e `ImportacionesState::AddFile`).
  - **NO pasar `imageHeaders` en peticiones JSON normales**: `MethodPost(url, data)` solo acepta 2 argumentos en `src/Config/Service.js` y Axios ya envía `application/json`. Para `FormData` (subida de archivos), Axios establece automáticamente el `multipart/form-data` con boundary.
  - Prevenir envíos dobles en acciones pesadas o submits con un flag `submitting` / `useRef`.
  - Manejar errores HTTP de forma uniforme con `SweetAlert2` (sin conexión, `422` con `data.errors` usando `Object.values(data.errors).flat()`, `data.message`, fallback genérico).

## 2. Capa HTTP (`src/Config/`)
- `Axios.js`: instancia configurada con `baseURL: process.env.REACT_APP_BACKEND_URL` y `withCredentials: true`.
- `Service.js`:
  - `MethodGet(url, params)` (export default)
  - `MethodGetPDF(url, params, config)` (para descargas `responseType: "blob"`)
  - `MethodPost(url, data)`, `MethodPut(url, data)`, `MethodDelete(url)`
- `TokenAuth.js`: inyecta `Authorization: Bearer <token>` en `clienteAxios.defaults.headers`.
- Nunca instanciar `axios` directo en componentes ni hardcodear URLs del backend.

## 3. UI, Tablas y Formularios (MUI v7 + DataGrid v8 + React Hook Form)
- **MUI v7 Grid**: usar `<Grid container spacing={2}>` y `<Grid size={12}>` (o `size={{ xs: 12, md: 6 }}`). No usar la sintaxis deprecada `item xs={12}`.
- **DataGrid v8 (`@mui/x-data-grid`)**:
  - Localizar siempre en español: `import { esES } from "@mui/x-data-grid/locales"` y pasar `localeText={esES.components.MuiDataGrid.defaultProps.localeText}`.
  - Usar `GridActionsCellItem` para columna `actions` (`Ver detalles` `#42A5F5`, `Editar` `#ed6c02`).
  - Usar `EstadoChip` (`src/Utils/EstadoChip.js`) para `estado` (`1=Inactivo`, `2=Activo`) y `dateFormatter` (`src/Utils/dateFormatter.js`) para fechas.
  - Deshabilitar selección innecesaria: `checkboxSelection={false}` y `disableRowSelectionOnClick`.
- **Formularios (`react-hook-form`)**:
  - Usar `react-hook-form` en todos los formularios nuevos (evitar introducir `formik` o `react-bootstrap` en código nuevo).
  - Usar `register(...)` para `TextField` simples y `<Controller>` para `TextField select` / inputs controlados de MUI.
  - En modales de edición (`Edit<Modulo>.js`): resetear formulario con `reset(...)` cuando cambie el registro y limpiar al cerrar (`handleDialogClose`), y manejar estado de carga/error al consultar `GET /<recurso>/${id}`.
  - En `Add<Modulo>.js`: llamar `reset()` al cerrar o después de crear con éxito para no conservar valores previos.
- **Modales de detalle (`ModalDetalle<Modulo>.js`)**:
  - Retornar `null` si la entidad aún no está cargada.
  - Presentar pares clave/valor en `TableContainer` + `Table` usando `dateFormatter` y `EstadoChip`.

## 4. Control de Acceso por Rol
- Roles definidos en `src/Utils/roles.js`: `1` Super Administrador, `2` Administrador, `3` Limitado, `4` Consultor.
- El acceso a un módulo requiere coherencia en **3 lugares**:
  1. **Rutas**: registrar `<Route path="/..." element={...} />` únicamente en los archivos de `src/Routes/` correspondientes (`SuperAdminRoutes`, `AdminRoutes`, `ConsultorRoutes`, `LimitadoRoutes`).
  2. **Menú lateral**: agregar ítem en `MODULOS` (`src/Components/Layout/Header.js`) y su `id` numérico en `PERMISOS_POR_ROL_MENU` (`src/Utils/roles.js`).
  3. **Acciones en UI**: ocultar botones de crear/editar/asignar para Consultor (`role_id === "4"`) usando `isRol(role_id, [1, 2])` o `role_id !== "4"`.

## 5. Convenciones de Nombres y Limpieza
- **Módulos existentes**: conservar rutas con tildes existentes (`Moduls/Categorías`, `Context/Categorías`, `Moduls/AdministraciónPaginas`) para no romper imports.
- **Módulos nuevos**: usar **ASCII sin tildes** en nombres de carpetas, archivos y rutas URL (ej. `src/Moduls/Reportes/Reportes.js`, ruta `/Reportes`, título visible `"Reportes"` con tildes correctas solo en textos de UI).
- Eliminar imports sin usar (evitar warnings de ESLint en `npm run build`).
