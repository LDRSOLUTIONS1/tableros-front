---
name: crear-modulo-front
description: >-
  Usar cuando el usuario solicite crear un nuevo módulo, pantalla CRUD o sección
  en tableros-front (React 18 + MUI 7 + Toolpad). Detalla todos los archivos que
  componen un módulo y los 10 pasos para integrarlo completamente.
---

# Crear un Nuevo Módulo en `tableros-front`

Un módulo completo en `tableros-front` (ej. `<Modulo>` en PascalCase ASCII sin tildes, recurso API `/<recurso>`) se compone de **8 archivos nuevos** y **4 integraciones** en archivos existentes:

### Archivos nuevos del módulo
1. `src/Context/<Modulo>/<Modulo>Context.js`
2. `src/Context/<Modulo>/<Modulo>Reducer.js`
3. `src/Context/<Modulo>/<Modulo>State.js`
4. `src/Moduls/<Modulo>/<Modulo>.js` (página principal envuelta en `<Layout>`)
5. `src/Moduls/<Modulo>/Add<Modulo>.js` (modal de creación con `react-hook-form`)
6. `src/Moduls/<Modulo>/Edit<Modulo>.js` (modal de edición con `react-hook-form`)
7. `src/Components/Tables/Table<Modulo>.js` (MUI X DataGrid v8 + toolbar + acciones por rol)
8. `src/Components/Modals/ModalDetalle<Modulo>.js` (modal de vista de detalle)

### Archivos existentes a actualizar
1. `src/Types/Index.js` (constantes de acción)
2. `src/AdminApp.js` (montar `<Modulo>State` Provider)
3. `src/Routes/*Routes.js` (agregar `<Route>` según roles permitidos)
4. `src/Components/Layout/Header.js` + `src/Utils/roles.js` (agregar entrada al menú lateral y permisos por rol)

> **Nota**: la carpeta de vistas del proyecto se llama `src/Moduls/` (sin la `e`). Colocar los módulos nuevos dentro de `src/Moduls/<Modulo>/` usando nombres ASCII sin tildes.

---

## Paso 1 — Constantes de Acción (`src/Types/Index.js`)
Agregar bloque del módulo:
```js
// <Modulo>
export const GET_<MODULO> = "GET_<MODULO>";
export const ADD_<MODULO> = "ADD_<MODULO>";
export const SHOW_<MODULO> = "SHOW_<MODULO>";
export const EDIT_<MODULO> = "EDIT_<MODULO>";
```

## Paso 2 — Contexto, Reducer y State (`src/Context/<Modulo>/`)
1. **`<Modulo>Context.js`**:
   ```js
   import { createContext } from "react";
   const <Modulo>Context = createContext();
   export default <Modulo>Context;
   ```
2. **`<Modulo>Reducer.js`**: manejar `GET_<MODULO>` (actualiza lista) y `SHOW_<MODULO>` (actualiza ítem seleccionado), manteniendo el reducer puro.
3. **`<Modulo>State.js`**:
   - Estado inicial: `{ items: [], item: null, ErrorsApi: [], success: false }` (usar nombres de dominio en español, ej. `reportes` / `reporte`).
   - Implementar `handleError(error)` con SweetAlert2 (conexión, `422` con `Object.values(data.errors).flat()`, `data.message`, genérico).
   - Implementar funciones `async`:
     - `Get<Modulo>()` → `MethodGet("/<recurso>")`
     - `Get<Entidad>(id)` → `MethodGet(`/<recurso>/${id}`)`
     - `Create<Modulo>(data)` → `MethodPost("/<recurso>", data)` → SweetAlert éxito → `Get<Modulo>()` → retornar `true` (`false` en catch).
     - `Edit<Modulo>(data)` → `MethodPut(`/<recurso>/${data.id}`, data)` → SweetAlert éxito → `Get<Modulo>()` → retornar `true` (`false` en catch).

## Paso 3 — Registrar Provider (`src/AdminApp.js`)
Importar `<Modulo>State` y envolver `<AppRouter />` junto a los demás providers.

## Paso 4 — Modal de Detalle (`src/Components/Modals/ModalDetalle<Modulo>.js`)
Tomar como referencia `src/Components/Modals/ModalDetalleCategorias.js`:
- Retornar `null` si el objeto de detalle es nulo.
- Mostrar los campos en `TableContainer` + `Table` usando `dateFormatter` para fechas y `<EstadoChip estado={item.estado} />` para el estatus.

## Paso 5 — Modales de Creación y Edición (`src/Moduls/<Modulo>/`)
Tomar como referencia `AddCategorías.js` y `EditCategorías.js`, aplicando estas mejoras:
- **`Add<Modulo>.js`**:
  - Usar `useForm()` de `react-hook-form`, MUI `Dialog` y `<Grid container spacing={2}>` con `<Grid size={12}>`.
  - Prevenir submit accidental con `Enter` si hay múltiples campos, o manejarlo limpiamente.
  - En `onSubmit`: `const ok = await Create<Modulo>(data); if (ok) { reset(); handleClose(); }` (evita cerrar el modal si el backend devuelve `422`).
- **`Edit<Modulo>.js`**:
  - Consultar `MethodGet(`/<recurso>/${id}`)` cuando `open && id` existan y poblar el form con `reset(...)`.
  - Incluir campo `estado` con `<Controller>` y opciones `[{ id: 1, nombre: "Inactivo" }, { id: 2, nombre: "Activo" }]`.
  - Al enviar: `const ok = await Edit<Modulo>({ ...data, id }); if (ok) handleDialogClose();`.

## Paso 6 — Tabla (`src/Components/Tables/Table<Modulo>.js`)
Tomar como referencia `src/Components/Tables/TableCategorías.js`:
- Usar `<DataGrid>` de `@mui/x-data-grid` con `esES` locale, `showToolbar`, `checkboxSelection={false}`, `disableRowSelectionOnClick`, paginación `[5, 10, 20, 50, 100]` e `initialState` ordenado por `id desc`.
- Columna `actions` con `GridActionsCellItem`:
  - `Ver detalles` (`VisibilityIcon`, `#42A5F5`) visible para todos los roles con acceso.
  - `Editar` (`EditIcon`, `#ed6c02`) solo cuando `isRol(role_id, [1, 2])` (oculto para Consultor `role_id === "4"`).
- Toolbar personalizada mostrando `Total: {rows.length}` y botón `Nuevo <entidad>` solo cuando `isRol(role_id, [1, 2])`.
- Renderizar `<ModalDetalle<Modulo>>`, `<Edit<Modulo>>` (condicional cuando `selectedId !== null`) y `<Add<Modulo>>`.

## Paso 7 — Página Principal (`src/Moduls/<Modulo>/<Modulo>.js`)
```jsx
import React, { useContext, useEffect } from "react";
import { Grid } from "@mui/material";
import Layout from "../../Components/Layout/Layout";
import <Modulo>Context from "../../Context/<Modulo>/<Modulo>Context";
import Table<Modulo> from "../../Components/Tables/Table<Modulo>";

const <Modulo> = () => {
  const { items, Get<Modulo> } = useContext(<Modulo>Context);

  useEffect(() => {
    Get<Modulo>();
  }, []);

  return (
    <Layout>
      <Grid spacing={2} sx={{ p: 2 }}>
        <Table<Modulo> rows={items} />
      </Grid>
    </Layout>
  );
};

export default <Modulo>;
```

## Paso 8 — Rutas por Rol (`src/Routes/`)
Agregar `<Route path="/<Modulo>" element={<Modulo />} />` únicamente en los routers de los roles autorizados:
- `SuperAdminRoutes.js` (Rol 1)
- `AdminRoutes.js` (Rol 2)
- `ConsultorRoutes.js` (Rol 4 — solo lectura)
- `LimitadoRoutes.js` (Rol 3 — solo si aplica)

## Paso 9 — Menú Lateral y Permisos
1. En `src/Components/Layout/Header.js`, agregar al arreglo `MODULOS` un objeto con el siguiente `id` libre (actualmente el último es `9` Logs → usar `10`, `11`, ...):
   ```js
   {
     id: 10,
     segment: "<Modulo>",
     title: "<Título visible>",
     icon: <<IconoMui /> />,
   }
   ```
2. En `src/Utils/roles.js`, agregar el nuevo `id` en `PERMISOS_POR_ROL_MENU` para cada rol que deba ver la opción en el menú.

## Paso 10 — Verificación
Ejecutar y comprobar compilación sin errores ni warnings nuevos:
```sh
npm run build
```
Confirmar en UI (si el servidor corre):
- Menú visible solo para los roles configurados.
- Consultor (`role_id = 4`) ve la tabla y detalle, pero NO los botones de crear/editar.
- Crear, ver detalle y editar refrescan la tabla correctamente y muestran errores `422` del backend.
