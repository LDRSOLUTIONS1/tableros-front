import React from "react";
import { Chip } from "@mui/material";
import { dateFormatter } from "../../Utils/dateFormatter";
import CorporateTable from "./CorporateTable";
import HistoryIcon from "@mui/icons-material/History";
import GridViewIcon from "@mui/icons-material/GridView";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function TableLogs({ rows = [] }) {
  const columns = [
    {
      field: "nombre_usuario",
      headerName: "Usuario",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      valueGetter: (value, row) => row.user?.name ?? "N/A",
    },
    {
      field: "login_at",
      headerName: "Entró",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      renderCell: (params) => dateFormatter(params.value),
    },
    {
      field: "logout_at",
      headerName: "Salió",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
      renderCell: (params) =>
        params.value ? (
          dateFormatter(params.value)
        ) : (
          <Chip
            label="Sesión activa"
            color="success"
            size="small"
            variant="outlined"
          />
        ),
    },
    {
      field: "ip_address",
      headerName: "IP",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
    {
      field: "user_agent",
      headerName: "Navegador",
      flex: 1,
      align: "center",
      headerAlign: "center",
      minWidth: 100,
    },
  ];

  return (
    <CorporateTable
        title="Logs de acceso"
        subtitle="Historial de inicios y cierres de sesión"
        icon={<HistoryIcon />}
        fileName="Logs"
        showStatusFilter={false}
        kpis={[
          { label: "Total de accesos", value: rows.length, color: "primary", icon: <GridViewIcon /> },
          { label: "Sesiones activas", value: rows.filter((r) => !r.logout_at).length, color: "success", icon: <CheckCircleIcon /> },
        ]}
        rows={rows}
        columns={columns}
    />
  );
}
