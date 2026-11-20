import React, { useContext, useState } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { GridActionsCellItem } from "@mui/x-data-grid";
import ModalDetalleRoles from "../Modals/ModalDetalleRoles";
import RolesContext from "../../Context/Roles/RolesContext";
import EditIcon from "@mui/icons-material/Edit";
import { dateFormatter } from "../../Utils/dateFormatter";
import EditRoles from "../../Moduls/Roles/EditRoles";
import AddRoles from "../../Moduls/Roles/AddRoles";
import { EstadoChip } from "../../Utils/EstadoChip";

import CorporateTable from "./CorporateTable";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

export default function TableRoles({ rows = [] }) {
  const { role, GetRole } = useContext(RolesContext);

  const [openModal, setOpenModal] = useState(false);
  const handleClickOpen = async (id) => {
    await GetRole(id);
    setOpenModal(true);
  };
  const handleClose = () => {
    setOpenModal(false);
  };

  const [modalUpdate, OpenModalUpdate] = useState(false);
  const [id_role, saveIdRole] = useState(null);
  const handleClickOpenEdit = (id) => {
    OpenModalUpdate(true);
    saveIdRole(id);
  };
  const handleClickCloseEdit = () => {
    OpenModalUpdate(false);
    saveIdRole(null);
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
          <GridActionsCellItem
            icon={<EditIcon sx={{ color: "#ed6c02" }} />}
            label="Editar"
            onClick={() => handleClickOpenEdit(params.id)}
          />,
        ];
        return actions;
      },
    },
    {
      field: "id",
      headerName: "Id", 
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "name",
      headerName: "Rol",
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
        title="Roles"
        subtitle="Administración de roles y permisos"
        icon={<AdminPanelSettingsIcon />}
        entityLabel="roles"
        fileName="Roles"
        addLabel="Nuevo rol"
        onAdd={handleClickOpenAdd}
        rows={rows}
        columns={columns}
      />
      <ModalDetalleRoles
        open={openModal}
        handleClose={handleClose}
        role={role}
      />

      {id_role !== null && (
        <EditRoles
          open={modalUpdate}
          handleClose={handleClickCloseEdit}
          id={id_role}
        />
      )}

      <AddRoles open={modalAdd} handleClose={handleClickCloseAdd} />
    </>
  );
}
