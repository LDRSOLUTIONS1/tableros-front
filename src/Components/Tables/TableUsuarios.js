import React, { useContext, useEffect, useState } from "react";
import { Box, Tooltip, Typography } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { GridActionsCellItem } from "@mui/x-data-grid";
import ModalDetalleUsuarios from "../Modals/ModalDetalleUsuarios";
import UsuariosContext from "../../Context/Usuarios/UsuariosContext";
import EditIcon from "@mui/icons-material/Edit";
import { dateFormatter } from "../../Utils/dateFormatter";
import EditUsuarios from "../../Moduls/Usuarios/EditUsuarios";
import AddUsuarios from "../../Moduls/Usuarios/AddUsuarios";
import { EstadoChip } from "../../Utils/EstadoChip";
import RolesContext from "../../Context/Roles/RolesContext";

import CorporateTable from "./CorporateTable";
import PeopleIcon from "@mui/icons-material/People";

export default function TableUsuarios({ rows = [] }) {
  const { usuario, GetUsuario } = useContext(UsuariosContext);
  const { roles, GetRoles } = useContext(RolesContext);

  const [openModal, setOpenModal] = useState(false);
  const handleClickOpen = async (id) => {
    await GetUsuario(id);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
  };

  const [modalUpdate, OpenModalUpdate] = useState(false);
  const [id_usuario, saveIdUsuario] = useState(null);
  const handleClickOpenEdit = (id) => {
    OpenModalUpdate(true);
    saveIdUsuario(id);
  };
  const handleClickCloseEdit = () => {
    OpenModalUpdate(false);
    saveIdUsuario(null);
  };

  const [modalAdd, setOpenModalAdd] = useState(false);
  const handleClickOpenAdd = () => {
    setOpenModalAdd(true);
  };

  const handleClickCloseAdd = () => {
    setOpenModalAdd(false);
  };

  useEffect(() => {
    GetRoles();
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
      field: "collaborator_number",
      headerName: "Número de colaborador",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "name",
      headerName: "Nombre completo",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "email",
      headerName: "Correo electrónico",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "empresa_puesto",
      headerName: "Empresa / Puesto",
      flex: 1.8,
      align: "left",
      headerAlign: "center",
      minWidth: 260,
      valueGetter: (value, row) =>
        [row.brand, row.location_name, row.puesto, row.area]
          .filter(Boolean)
          .join(" · ") || "N/A",
      renderCell: (params) => {
        const brand = params.row.brand ?? "N/A";
        const location = params.row.location_name ?? "N/A";
        const puesto = params.row.puesto ?? "N/A";
        const area = params.row.area ?? "N/A";

        return (
          <Tooltip
            arrow
            placement="top-start"
            title={
              <Box sx={{ p: 0.25 }}>
                <Typography variant="caption" display="block" fontWeight={600}>
                  {brand} · {location}
                </Typography>
                <Typography variant="caption" display="block">
                  {puesto} · {area}
                </Typography>
              </Box>
            }
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                height: "100%",
                width: "100%",
                overflow: "hidden",
                lineHeight: 1.3,
              }}
            >
              <Typography variant="body2" fontWeight={600} noWrap>
                {brand}
                <Box
                  component="span"
                  sx={{
                    fontWeight: 400,
                    color: "text.secondary",
                    fontSize: "0.75rem",
                  }}
                >
                  {" · "}
                  {location}
                </Box>
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                <Box
                  component="span"
                  sx={{ fontWeight: 600, color: "text.primary" }}
                >
                  {puesto}
                </Box>
                {" · "}
                {area}
              </Typography>
            </Box>
          </Tooltip>
        );
      },
    },
    {
      field: "rol",
      headerName: "Rol",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      valueGetter: (value, row) => row.role?.name ?? "N/A",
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
        title="Usuarios"
        subtitle="Administración de usuarios del sistema"
        icon={<PeopleIcon />}
        entityLabel="usuarios"
        fileName="Usuarios"
        addLabel="Nuevo usuario"
        onAdd={handleClickOpenAdd}
        rows={rows}
        columns={columns}
      />
      <ModalDetalleUsuarios
        open={openModal}
        handleClose={handleClose}
        usuario={usuario}
      />

      {id_usuario !== null && (
        <EditUsuarios
          open={modalUpdate}
          handleClose={handleClickCloseEdit}
          id={id_usuario}
          roles={roles}
          rows={rows}
        />
      )}

      <AddUsuarios
        open={modalAdd}
        handleClose={handleClickCloseAdd}
        roles={roles}
        rows={rows}
      />
    </>
  );
}
