import React, { useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  useTheme,
  alpha,
  useMediaQuery,
  TextField,
  InputAdornment,
  IconButton,
  MenuItem,
  Tooltip,
  Button,
} from "@mui/material";
import {
  DataGrid,
  Toolbar,
  ToolbarButton,
  ColumnsPanelTrigger,
  ExportPrint,
} from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PrintIcon from "@mui/icons-material/Print";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import GridViewIcon from "@mui/icons-material/GridView";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import * as XLSX from "xlsx";
import { dateFormatter } from "../../Utils/dateFormatter";

function GridActionsToolbar({ onExcel }) {
  return (
    <Toolbar>
      <Tooltip title="Administrar columnas">
        <ColumnsPanelTrigger render={<ToolbarButton />}>
          <ViewColumnIcon fontSize="small" />
        </ColumnsPanelTrigger>
      </Tooltip>
      <Tooltip title="Descargar Excel">
        <ToolbarButton onClick={onExcel}>
          <FileDownloadIcon fontSize="small" />
        </ToolbarButton>
      </Tooltip>
      <Tooltip title="Imprimir">
        <ExportPrint render={<ToolbarButton />}>
          <PrintIcon fontSize="small" />
        </ExportPrint>
      </Tooltip>
    </Toolbar>
  );
}

function KpiCard({ label, value, color, icon, p }) {
  return (
    <Box
      sx={{
        flex: "1 1 180px",
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        p: 1.5,
        borderRadius: 1.5,
        border: `1px solid ${p.divider}`,
        borderLeft: `4px solid ${color}`,
      }}
    >
      <Box sx={{ color, display: "flex" }}>{icon}</Box>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      </Box>
    </Box>
  );
}

const ESTADOS = { 1: "Inactivo", 2: "Activo" };

/**
 * Tabla corporativa reutilizable (tema claro/oscuro).
 *
 * Props:
 * - title, subtitle, icon: encabezado
 * - rows, columns: datos y columnas del DataGrid
 * - entityLabel: texto plural para las tarjetas (ej. "tableros")
 * - showStatusFilter: muestra filtro de Estatus y tarjetas Total/Activos/Inactivos
 * - kpis: [{ label, value, color: "primary|success|error|warning|info", icon }] (reemplaza las tarjetas por defecto)
 * - addLabel, onAdd: botón de crear (si no se pasa onAdd no se muestra)
 * - fileName: nombre base del Excel
 * - pageSize: tamaño de página inicial
 */
export default function CorporateTable({
  title,
  subtitle,
  icon,
  rows = [],
  columns = [],
  entityLabel = "registros",
  showStatusFilter = true,
  kpis,
  addLabel = "Nuevo",
  onAdd,
  fileName = "Exportacion",
  pageSize = 10,
}) {
  const theme = useTheme();
  const p = theme.vars?.palette ?? theme.palette;
  const tint = (a) =>
    theme.vars
      ? `rgba(${p.primary.mainChannel} / ${a})`
      : alpha(p.primary.main, a);
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [search, setSearch] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("all");

  const dataColumns = useMemo(
    () => columns.filter((c) => c.field !== "actions" && c.type !== "actions"),
    [columns],
  );

  const getValue = (col, row) => {
    let v = row[col.field];
    if (col.valueGetter) {
      try {
        v = col.valueGetter(v, row);
      } catch (e) {
        v = row[col.field];
      }
    }
    if (v === null || v === undefined) return "";
    if (col.type === "singleSelect" && col.field === "estado")
      return ESTADOS[v] ?? v;
    if (/_at$/.test(col.field)) return dateFormatter(v);
    return v;
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (
        showStatusFilter &&
        estadoFiltro !== "all" &&
        String(r.estado) !== estadoFiltro
      )
        return false;
      if (!q) return true;
      return dataColumns.some((c) =>
        String(getValue(c, r)).toLowerCase().includes(q),
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, search, estadoFiltro, dataColumns, showStatusFilter]);

  const hayFiltros = search !== "" || estadoFiltro !== "all";
  const limpiarFiltros = () => {
    setSearch("");
    setEstadoFiltro("all");
  };

  const exportarExcel = () => {
    const data = filteredRows.map((r) => {
      const obj = {};
      dataColumns.forEach((c) => {
        obj[c.headerName || c.field] = getValue(c, r);
      });
      return obj;
    });
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = dataColumns.map(() => ({ wch: 24 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Datos");
    XLSX.writeFile(
      wb,
      `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  const colorOf = (c) => p[c]?.main ?? c;

  const cards =
    kpis ??
    (showStatusFilter
      ? [
          {
            label: `Total de ${entityLabel}`,
            value: rows.length,
            color: "primary",
            icon: <GridViewIcon />,
          },
          {
            label: "Activos",
            value: rows.filter((r) => r.estado === 2).length,
            color: "success",
            icon: <CheckCircleIcon />,
          },
          {
            label: "Inactivos",
            value: rows.filter((r) => r.estado === 1).length,
            color: "error",
            icon: <CancelIcon />,
          },
        ]
      : [
          {
            label: `Total de ${entityLabel}`,
            value: rows.length,
            color: "primary",
            icon: <GridViewIcon />,
          },
        ]);

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        border: `1px solid ${p.divider}`,
        backgroundColor: p.background.paper,
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.12)",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 2,
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${p.divider}`,
          backgroundColor: p.action.hover,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: p.primary.main,
              backgroundColor: tint(0.12),
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        {onAdd && (
          <Button
            variant="contained"
            disableElevation
            startIcon={<AddIcon />}
            onClick={onAdd}
            sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 600 }}
          >
            {addLabel}
          </Button>
        )}
      </Box>

      <Box sx={{ px: 3, pt: 2, display: "flex", flexWrap: "wrap", gap: 2 }}>
        {cards.map((k) => (
          <KpiCard
            key={k.label}
            label={k.label}
            value={k.value}
            color={colorOf(k.color)}
            icon={k.icon}
            p={p}
          />
        ))}
      </Box>

      <Box
        sx={{
          px: 3,
          py: 2,
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          alignItems: "center",
        }}
      >
        <TextField
          size="small"
          placeholder="Buscar en la tabla"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: "1 1 280px", maxWidth: 420 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: search && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearch("")}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        {showStatusFilter && (
          <TextField
            select
            size="small"
            label="Estatus"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="all">Todos</MenuItem>
            <MenuItem value="2">Activo</MenuItem>
            <MenuItem value="1">Inactivo</MenuItem>
          </TextField>
        )}
        {hayFiltros && (
          <Button
            size="small"
            startIcon={<FilterAltOffIcon />}
            onClick={limpiarFiltros}
            sx={{ textTransform: "none" }}
          >
            Limpiar filtros
          </Button>
        )}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ ml: "auto", fontWeight: 600 }}
        >
          {filteredRows.length} de {rows.length} registros
        </Typography>
      </Box>

      <Box sx={{ width: "100%", height: isMobile ? 400 : 520 }}>
        <DataGrid
          rows={filteredRows}
          columns={columns}
          autoHeight={isMobile}
          checkboxSelection={false}
          disableRowSelectionOnClick
          disableColumnMenu
          showToolbar
          slots={{ toolbar: GridActionsToolbar }}
          slotProps={{ toolbar: { onExcel: exportarExcel } }}
          pageSizeOptions={[5, 10, 20, 50, 100]}
          initialState={{
            pagination: { paginationModel: { pageSize, page: 0 } },
            sorting: { sortModel: [{ field: "id", sort: "desc" }] },
          }}
          localeText={esES.components.MuiDataGrid.defaultProps.localeText}
          sx={{
            border: "none",
            borderTop: `1px solid ${p.divider}`,
            borderRadius: 0,
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: tint(0.08),
              borderBottom: `1px solid ${p.divider}`,
            },
            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 700,
              fontSize: "0.8rem",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              color: p.text.primary,
            },
            "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-cell:focus-within":
              { outline: "none" },
            "& .MuiDataGrid-footerContainer": {
              borderTop: `1px solid ${p.divider}`,
            },
            "& .MuiDataGrid-cell": {
              borderBottom: `1px solid ${p.divider}`,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            },
            "& .MuiDataGrid-row:hover": {
              backgroundColor: p.action.hover,
              transition: "0.2s ease-in-out",
            },
          }}
        />
      </Box>
    </Paper>
  );
}
