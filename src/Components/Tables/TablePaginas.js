import React, { useContext, useEffect, useState } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { GridActionsCellItem } from "@mui/x-data-grid";
import ModalDetallePagina from "../Modals/ModalDetallePagina";
import AdministraciónPaginasContext from "../../Context/AdministraciónPaginas/AdministraciónPaginasContext";
import EditIcon from "@mui/icons-material/Edit";
import { dateFormatter } from "../../Utils/dateFormatter";
import EditPaginas from "../../Moduls/AdministraciónPaginas/EditPaginas";
import AddPaginas from "../../Moduls/AdministraciónPaginas/AddPaginas";
import { EstadoChip } from "../../Utils/EstadoChip";
import TablerosContext from "../../Context/Tableros/TablerosContext";
import PermDataSettingIcon from "@mui/icons-material/PermDataSetting";
import ModalPermissions from "../Modals/ModalPermissions";

import CorporateTable from "./CorporateTable";
import ArticleIcon from "@mui/icons-material/Article";

export default function TablePaginas({ rows = [] }) {
  const { pagina, GetPagina } = useContext(AdministraciónPaginasContext);
  const { tableros, GetTableros } = useContext(TablerosContext);
  const role_id = localStorage.getItem("role_id");

  const [openModal, setOpenModal] = useState(false);
  const handleClickOpen = async (id) => {
    await GetPagina(id);
    setOpenModal(true);
  };
  const handleClose = () => {
    setOpenModal(false);
  };

  const [modalUpdate, OpenModalUpdate] = useState(false);
  const [id_pagina, saveIdPagina] = useState(null);
  const handleClickOpenEdit = (id) => {
    OpenModalUpdate(true);
    saveIdPagina(id);
  };
  const handleClickCloseEdit = () => {
    OpenModalUpdate(false);
    saveIdPagina(null);
  };

  const [modalAdd, setOpenModalAdd] = useState(false);
  const handleClickOpenAdd = () => {
    setOpenModalAdd(true);
  };

  const handleClickCloseAdd = () => {
    setOpenModalAdd(false);
  };

  const [modalPermissions, OpenModalPermissions] = useState(false);
  const [paginaSeleccionada, setPaginaSeleccionada] = useState(null);

  const handleClickOpenPermissions = (row) => {
    setPaginaSeleccionada(row);
    OpenModalPermissions(true);
  };

  const handleClickClosePermissions = () => {
    OpenModalPermissions(false);
    setPaginaSeleccionada(null);
  };

  useEffect(() => {
    GetTableros();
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
              icon={<PermDataSettingIcon sx={{ color: "#15ff00" }} />}
              label="Configurar Excel"
              onClick={() => handleClickOpenPermissions(params.row)}
            />,
          );
        }
        return actions;
      },
    },
    {
      field: "tablero",
      headerName: "Tablero",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 250,
      valueGetter: (value, row) => row.dashboard?.nombre || "Sin tablero",
    },
    {
      field: "descripcion_tablero",
      headerName: "Descripción del tablero",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 300,
      valueGetter: (value, row) =>
        row.dashboard?.descripcion || "Sin descripción",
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
      field: "total_excels",
      headerName: "Excel asociados",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "orden",
      headerName: "Orden",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "created_at",
      headerName: "Creado en",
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
        title="Páginas"
        subtitle="Administración de páginas de los tableros"
        icon={<ArticleIcon />}
        entityLabel="páginas"
        fileName="Paginas"
        addLabel="Nueva página"
        onAdd={role_id !== "4" ? handleClickOpenAdd : undefined}
        rows={rows}
        columns={columns}
      />
      <ModalDetallePagina
        open={openModal}
        handleClose={handleClose}
        pagina={pagina}
      />

      {id_pagina !== null && (
        <EditPaginas
          open={modalUpdate}
          handleClose={handleClickCloseEdit}
          id={id_pagina}
          tableros={tableros}
        />
      )}

      <AddPaginas
        open={modalAdd}
        handleClose={handleClickCloseAdd}
        tableros={tableros}
      />

      {paginaSeleccionada !== null && (
        <ModalPermissions
          open={modalPermissions}
          handleClose={handleClickClosePermissions}
          id={paginaSeleccionada.id}
          pagina={paginaSeleccionada}
        />
      )}
    </>
  );
}
