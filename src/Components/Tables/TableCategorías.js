import React, { useContext, useMemo, useState } from "react";
import { Box, Typography, Paper, useTheme, alpha, useMediaQuery, TextField, InputAdornment, IconButton, MenuItem, Tooltip } from "@mui/material";
import CategoryIcon from "@mui/icons-material/Category";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DataGrid, GridActionsCellItem, Toolbar, ToolbarButton, ColumnsPanelTrigger, ExportPrint } from "@mui/x-data-grid";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PrintIcon from "@mui/icons-material/Print";
import GridViewIcon from "@mui/icons-material/GridView";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import * as XLSX from "xlsx";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import ModalDetalleCategorias from "../Modals/ModalDetalleCategorias";
import CategoríasContext from "../../Context/Categorías/CategoríasContext";
import EditIcon from "@mui/icons-material/Edit";
import { dateFormatter } from "../../Utils/dateFormatter";
import EditCategorías from "../../Moduls/Categorías/EditCategorías";
import AddIcon from "@mui/icons-material/Add";
import { Button } from "@mui/material";
import AddCategorías from "../../Moduls/Categorías/AddCategorías";
import { EstadoChip } from "../../Utils/EstadoChip";
import { esES } from "@mui/x-data-grid/locales";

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

function KpiCard({ label, value, color, icon, p, tint }) {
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
export default function TableCategorías({ rows = [] }) {
  const { categoria, GetCategoria } = useContext(CategoríasContext);
  const theme = useTheme();
  const p = theme.vars?.palette ?? theme.palette;
  const tint = (a) =>
    theme.vars
      ? `rgba(${p.primary.mainChannel} / ${a})`
      : alpha(p.primary.main, a);
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const role_id = localStorage.getItem("role_id");

  const [openModal, setOpenModal] = useState(false);

  const handleClickOpen = async (id) => {
    await GetCategoria(id);
    setOpenModal(true);
  };
  const handleClose = () => {
    setOpenModal(false);
  };

  const [modalUpdate, OpenModalUpdate] = useState(false);
  const [id_categoría, saveIdCategoría] = useState(null);
  const handleClickOpenEdit = (id) => {
    OpenModalUpdate(true);
    saveIdCategoría(id);
  };
  const handleClickCloseEdit = () => {
    OpenModalUpdate(false);
    saveIdCategoría(null);
  };

  const [modalAdd, setOpenModalAdd] = useState(false);
  const handleClickOpenAdd = () => {
    setOpenModalAdd(true);
  };

  const handleClickCloseAdd = () => {
    setOpenModalAdd(false);
  };

  const columns = [
    {
      field: "actions",
      headerName: "Acciones",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 150,
      type: "actions",
      getActions: (params) => {
        const actions = [
          <GridActionsCellItem
            icon={<VisibilityIcon sx={{ color: "#42A5F5" }} />}
            label="Ver detalles"
            onClick={() => handleClickOpen(params.id)}
          />,
        ];
        if (role_id !== "4") {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon sx={{ color: "#ed6c02" }} />}
              label="Editar"
              onClick={() => handleClickOpenEdit(params.id)}
            />,
          );
        }
        return actions;
      },
    },
    {
      field: "nombre",
      headerName: "Categoría",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "descripcion",
      headerName: "Descripción",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "updated_at",
      headerName: "Actualizado en",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      renderCell: (params) => dateFormatter(params.value),
    },
    {
      field: "estado",
      headerName: "Estatus",
      flex: 0.5,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      type: "singleSelect",
      valueOptions: [
        { value: 1, label: "Inactivo" },
        { value: 2, label: "Activo" },
      ],
      renderCell: (params) => <EstadoChip estado={params.value} />,
    },
  ];

  const [search, setSearch] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("all");

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (estadoFiltro !== "all" && String(r.estado) !== estadoFiltro)
        return false;
      if (!q) return true;
      return [r.nombre, r.descripcion].some((v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [rows, search, estadoFiltro]);

  const exportarExcel = () => {
    const data = filteredRows.map((r) => ({
      Categoría: r.nombre,
      Descripción: r.descripcion,
      Estatus: r.estado === 2 ? "Activo" : "Inactivo",
      "Actualizado en": r.updated_at ? dateFormatter(r.updated_at) : "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = [{ wch: 30 }, { wch: 50 }, { wch: 12 }, { wch: 22 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Categorías");
    XLSX.writeFile(wb, `Categorias_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const activos = rows.filter((r) => r.estado === 2).length;
  const inactivos = rows.filter((r) => r.estado === 1).length;

  const hayFiltros = search !== "" || estadoFiltro !== "all";
  const limpiarFiltros = () => {
    setSearch("");
    setEstadoFiltro("all");
  };

  return (
    <>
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
              <CategoryIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Categorías
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Administración de categorías de tableros
              </Typography>
            </Box>
          </Box>
          {role_id !== "4" && (
            <Button
              variant="contained"
              disableElevation
              startIcon={<AddIcon />}
              onClick={handleClickOpenAdd}
              sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 600 }}
            >
              Nueva categoría
            </Button>
          )}
        </Box>

        <Box
          sx={{
            px: 3,
            pt: 2,
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <KpiCard label="Total de categorías" value={rows.length} color={p.primary.main} icon={<GridViewIcon />} p={p} />
          <KpiCard label="Activas" value={activos} color={p.success.main} icon={<CheckCircleIcon />} p={p} />
          <KpiCard label="Inactivas" value={inactivos} color={p.error.main} icon={<CancelIcon />} p={p} />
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
            placeholder="Buscar por nombre o descripción"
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
              pagination: {
                paginationModel: { pageSize: 10, page: 0 },
              },
              sorting: {
                sortModel: [{ field: "id", sort: "desc" }],
              },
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
      <ModalDetalleCategorias
        open={openModal}
        handleClose={handleClose}
        categoria={categoria}
      />

      {id_categoría !== null && (
        <EditCategorías
          open={modalUpdate}
          handleClose={handleClickCloseEdit}
          id={id_categoría}
        />
      )}

      <AddCategorías open={modalAdd} handleClose={handleClickCloseAdd} />
    </>
  );
}
