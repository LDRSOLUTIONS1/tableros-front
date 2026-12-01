import React, { useContext, useState } from "react";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import { dateFormatter } from "../../Utils/dateFormatter";
import EditImportaciones from "../../Moduls/Importaciones/EditImportaciones";
import AddImportaciones from "../../Moduls/Importaciones/AddImportaciones";
import { EstadoChip } from "../../Utils/EstadoChip";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import AddFileExcel from "../../Moduls/Importaciones/AddFileExcel";
import { useNavigate } from "react-router-dom";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ImportacionesContext from "../../Context/Importaciones/ImportacionesContext";

import CorporateTable from "./CorporateTable";
import TableChartIcon from "@mui/icons-material/TableChart";

export default function TableImportaciones({ rows = [] }) {
  const navigate = useNavigate();
  const role_id = localStorage.getItem("role_id");
  const { handleClickDownload } = useContext(ImportacionesContext);

  const [modalUpdate, OpenModalUpdate] = useState(false);
  const [id_importacion, saveIdImportacion] = useState(null);
  const handleClickOpenEdit = (id) => {
    OpenModalUpdate(true);
    saveIdImportacion(id);
  };
  const handleClickCloseEdit = () => {
    OpenModalUpdate(false);
    saveIdImportacion(null);
  };

  const [modalAdd, setOpenModalAdd] = useState(false);
  const handleClickOpenAdd = () => {
    setOpenModalAdd(true);
  };

  const handleClickCloseAdd = () => {
    setOpenModalAdd(false);
  };

  const [modalFile, setOpenModalFile] = useState(false);
  const [id_importacion_file, saveIdImportacionFile] = useState(null);
  const handleClickOpenFile = (row) => {
    setOpenModalFile(true);
    saveIdImportacionFile(row.id);

    setImportacionSeleccionada({
      codigo: row.codigo,
      nombre: row.nombre,
    });
  };

  const handleClickCloseFile = () => {
    setOpenModalFile(false);
    saveIdImportacionFile(null);
  };

  const [importacionSeleccionada, setImportacionSeleccionada] = useState({
    codigo: "",
    nombre: "",
  });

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
            icon={<EditIcon sx={{ color: "#ed6c02" }} />}
            label="Editar"
            onClick={() => handleClickOpenEdit(params.id)}
          />,
        ];

        if (role_id !== "5") {
          actions.push(
            <GridActionsCellItem
              icon={<FileDownloadIcon sx={{ color: "#1b04ec" }} />}
              label="Descargar Excel"
              onClick={() => handleClickDownload(params.id)}
            />,
          );
        }

        if (role_id !== "5") {
          actions.push(
            <GridActionsCellItem
              icon={<FileUploadIcon sx={{ color: "#4ced02" }} />}
              label="Importar Excel"
              onClick={() => handleClickOpenFile(params.row)}
            />,
          );
        }
        if (role_id !== "5") {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon sx={{ color: "#42b3f5" }} />}
              label="Ver detalles"
              onClick={() => navigate(`/importaciones/${params.id}`)}
            />,
          );
        }

        return actions;
      },
    },
    {
      field: "codigo",
      headerName: "Código",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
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
    // {
    //   field: "current_version_id",
    //   headerName: "Versión actual",
    //   flex: 1,
    //   align: "center",
    //   headerAlign: "center",
    //   minWidth: 100,
    // },
    {
      field: "estado",
      headerName: "Estado",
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
    {
      field: "created_at",
      headerName: "Última importación",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      renderCell: (params) => dateFormatter(params.value),
    },
  ];

  return (
    <>
      <CorporateTable
        title="Importaciones de Excel"
        subtitle="Fuentes de datos y versionado de archivos Excel"
        icon={<TableChartIcon />}
        entityLabel="fuentes"
        fileName="Importaciones"
        pageSize={20}
        addLabel="Nueva fuente de Excel"
        onAdd={role_id !== "5" ? handleClickOpenAdd : undefined}
        rows={rows}
        columns={columns}
      />

      {id_importacion !== null && (
        <EditImportaciones
          open={modalUpdate}
          handleClose={handleClickCloseEdit}
          id={id_importacion}
        />
      )}

      <AddImportaciones open={modalAdd} handleClose={handleClickCloseAdd} />

      {id_importacion_file !== null && (
        <AddFileExcel
          open={modalFile}
          handleClose={handleClickCloseFile}
          id={id_importacion_file}
          codigo={importacionSeleccionada.codigo}
          nombre={importacionSeleccionada.nombre}
        />
      )}
    </>
  );
}
