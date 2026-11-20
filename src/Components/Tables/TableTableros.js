import React, { useContext, useEffect, useState } from "react";
import { Box } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { GridActionsCellItem } from "@mui/x-data-grid";
import ModalDetalleTableros from "../Modals/ModalDetalleTableros";
import TablerosContext from "../../Context/Tableros/TablerosContext";
import EditIcon from "@mui/icons-material/Edit";
import { dateFormatter } from "../../Utils/dateFormatter";
import EditTableros from "../../Moduls/Tableros/EditTableros";
import { Button } from "@mui/material";
import AddTableros from "../../Moduls/Tableros/AddTableros";
import { EstadoChip } from "../../Utils/EstadoChip";
import CategoríasContext from "../../Context/Categorías/CategoríasContext";
import ModalTablero from "../Modals/ModalTablero";
import { useNavigate } from "react-router-dom";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";

import CorporateTable from "./CorporateTable";
import DashboardIcon from "@mui/icons-material/Dashboard";

export default function TableTableros({ rows = [] }) {
  const { tablero, GetTablero } = useContext(TablerosContext);
  const navigate = useNavigate();
  const [openModal, setOpenModal] = useState(false);
  const { categorias, GetCategorias } = useContext(CategoríasContext);
  const role_id = localStorage.getItem("role_id");

  const handleClickOpen = async (id) => {
    await GetTablero(id);
    setOpenModal(true);
  };
  const handleClose = () => {
    setOpenModal(false);
  };

  const [modalUpdate, OpenModalUpdate] = useState(false);
  const [id_tablero, saveIdTablero] = useState(null);
  const handleClickOpenEdit = (id) => {
    OpenModalUpdate(true);
    saveIdTablero(id);
  };
  const handleClickCloseEdit = () => {
    OpenModalUpdate(false);
    saveIdTablero(null);
  };

  const [modalAdd, setOpenModalAdd] = useState(false);
  const handleClickOpenAdd = () => {
    setOpenModalAdd(true);
  };

  const handleClickCloseAdd = () => {
    setOpenModalAdd(false);
  };

  const [openModalReact, setOpenModalReact] = useState(false);
  const [tableroSeleccionado, setTableroSeleccionado] = useState(null);

  const handleClickOpenReact = (tablero) => {
    setTableroSeleccionado(tablero);
    setOpenModalReact(true);
  };

  const handleCloseReact = () => {
    setOpenModalReact(false);
    setTableroSeleccionado(null);
  };

  useEffect(() => {
    GetCategorias();
  }, []);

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
        if (role_id !== "4") {
          actions.push(
            <GridActionsCellItem
              icon={<FolderOpenIcon sx={{ color: "#42b3f5" }} />}
              label="Ver importaciones de Excel"
              onClick={() => navigate(`/Importaciones?tablero_id=${params.id}`)}
            />,
          );
        }
        return actions;
      },
    },
    {
      field: "category",
      headerName: "Categoría",
      flex: 1,
      minWidth: 180,
      headerAlign: "center",
      align: "center",
      valueGetter: (value, row) => row.category?.nombre || "Sin categoría",
    },
    {
      field: "nombre",
      headerName: "Nombre",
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
      field: "tablero",
      headerName: "Tablero",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.5,
            width: "100%",
            height: "100%",
          }}
        >
          <Button
            size="small"
            variant="outlined"
            startIcon={<VisibilityIcon />}
            onClick={() => handleClickOpenReact(params.row)}
            sx={{ borderRadius: 3, textTransform: "none" }}
          >
            Ver tablero
          </Button>
        </Box>
      ),
    },
    {
      field: "url",
      headerName: "Url",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "fuente",
      headerName: "Fuente",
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

  return (
    <>
      <CorporateTable
        title="Tableros"
        subtitle="Administración de tableros de Power BI"
        icon={<DashboardIcon />}
        entityLabel="tableros"
        fileName="Tableros"
        addLabel="Nuevo tablero"
        onAdd={role_id !== "4" ? handleClickOpenAdd : undefined}
        rows={rows}
        columns={columns}
      />
      <ModalDetalleTableros
        open={openModal}
        handleClose={handleClose}
        tablero={tablero}
      />

      {id_tablero !== null && (
        <EditTableros
          open={modalUpdate}
          handleClose={handleClickCloseEdit}
          id={id_tablero}
          categorias={categorias}
        />
      )}

      <AddTableros
        open={modalAdd}
        handleClose={handleClickCloseAdd}
        categorias={categorias}
      />

      <ModalTablero
        open={openModalReact}
        handleClose={handleCloseReact}
        tablero={tableroSeleccionado}
      />
    </>
  );
}
