import * as React from "react";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useCallback, useEffect, useContext, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  MenuItem,
  Typography,
} from "@mui/material";
import MethodGet from "../../Config/Service";
import ImportacionesContext from "../../Context/Importaciones/ImportacionesContext";

const DEFAULT_VALUES = {
  codigo: "",
  nombre: "",
  descripcion: "",
  estado: "",
};

const ESTADOS = [
  { id: 1, nombre: "Inactivo" },
  { id: 2, nombre: "Activo" },
];

export default function EditImportaciones({ open, handleClose, id }) {
  const { EditImportaciones } = useContext(ImportacionesContext);

  const [loading, setLoading] = useState(Boolean(open && id));
  const [saving, setSaving] = useState(false);
  const [errorCarga, setErrorCarga] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const {
    control,
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: DEFAULT_VALUES,
  });

  const cargarImportacion = useCallback(
    async (signal) => {
      if (!open || !id) return;

      setLoading(true);
      setErrorCarga("");

      try {
        const res = await MethodGet(`/importaciones/${id}`, undefined, {
          signal,
        });

        if (signal?.aborted) return;

        const data = res.data || {};
        reset({
          codigo: data.codigo ?? "",
          nombre: data.nombre ?? "",
          descripcion: data.descripcion ?? "",
          estado: data.estado ?? "",
        });
      } catch (error) {
        if (signal?.aborted || error?.code === "ERR_CANCELED") return;

        setErrorCarga(
          error?.response?.data?.message ||
          "No fue posible cargar la información de esta fuente de Excel.",
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id, open, reset],
  );

  useEffect(() => {
    if (!open || !id) return undefined;

    const controller = new AbortController();
    cargarImportacion(controller.signal);

    return () => {
      controller.abort();
    };
  }, [open, id, reloadTick, cargarImportacion]);

  const onSubmit = async (data) => {
    if (loading || saving || errorCarga) return;

    setSaving(true);
    const payload = {
      ...data,
      id,
    };

    const ok = await EditImportaciones(payload);
    setSaving(false);

    if (ok) {
      reset(DEFAULT_VALUES);
      handleClose();
    }
  };

  const handleDialogClose = () => {
    if (saving) return;
    reset(DEFAULT_VALUES);
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleDialogClose} fullWidth maxWidth="sm">
      <DialogTitle>Editar fuente de excel</DialogTitle>

      <form
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
        onKeyDown={(e) => {
          if (e.code === "Enter" || e.code === "NumpadEnter") {
            e.preventDefault();
          }
        }}
      >
        <DialogContent>
          {loading ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 1.5,
                py: 5,
              }}
            >
              <CircularProgress size={32} />
              <Typography variant="body2" color="text.secondary">
                Cargando información de la fuente...
              </Typography>
            </Box>
          ) : errorCarga ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => setReloadTick((tick) => tick + 1)}
                >
                  Reintentar
                </Button>
              }
            >
              {errorCarga}
            </Alert>
          ) : (
            <Grid container spacing={2} sx={{ pt: 0.5 }}>
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Código"
                  disabled={saving}
                  InputLabelProps={{ shrink: true }}
                  {...register("codigo", {
                    maxLength: { value: 255, message: "Máximo 255 caracteres" },
                  })}
                  error={!!errors.codigo}
                  helperText={errors.codigo?.message}
                />
              </Grid>

              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Nombre"
                  disabled={saving}
                  InputLabelProps={{ shrink: true }}
                  {...register("nombre", {
                    required: "Este campo es obligatorio",
                    minLength: { value: 1, message: "Mínimo 1 carácter" },
                    maxLength: { value: 255, message: "Máximo 255 caracteres" },
                  })}
                  error={!!errors.nombre}
                  helperText={errors.nombre?.message}
                />
              </Grid>

              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Descripción"
                  disabled={saving}
                  InputLabelProps={{ shrink: true }}
                  {...register("descripcion", {
                    maxLength: { value: 500, message: "Máximo 500 caracteres" },
                  })}
                  error={!!errors.descripcion}
                  helperText={errors.descripcion?.message}
                />
              </Grid>

              <Grid size={12}>
                <Controller
                  name="estado"
                  control={control}
                  rules={{
                    required: "Este campo es obligatorio",
                  }}
                  render={({ field }) => (
                    <TextField
                      select
                      fullWidth
                      label="Estatus"
                      disabled={saving}
                      {...field}
                      error={!!errors.estado}
                      helperText={errors.estado?.message}
                    >
                      <MenuItem value="">
                        <em>-- Seleccionar una opción --</em>
                      </MenuItem>

                      {ESTADOS.map((item) => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.nombre}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleDialogClose}
            disabled={saving}
            sx={{
              backgroundColor: "red",
              color: "white",
              "&:hover": {
                backgroundColor: "darkred",
              },
            }}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            disabled={loading || saving || Boolean(errorCarga)}
            sx={{
              backgroundColor: "#1565c0",
              color: "white",
              "&:hover": {
                backgroundColor: "#0d47a1",
              },
              "&.Mui-disabled": {
                backgroundColor: "rgba(21, 101, 192, 0.35)",
                color: "rgba(255, 255, 255, 0.7)",
              },
            }}
          >
            {saving ? "Actualizando..." : "Actualizar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
