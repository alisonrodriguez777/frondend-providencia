import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Checkbox,
  ListItemText,
  Snackbar,
  Alert,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import "../styles/Dataset.css";
import Navbar from "./Navbar";

export default function Dataset() {
  const [texto, setTexto] = useState("");
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState([]);
  const [loading, setLoading] = useState(false);


  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info", 
  });

  const etiquetas = [
    { ui: "Depresión", value: "depresion" },
    { ui: "Baja autoestima", value: "baja_autoestima" },
    { ui: "Mala conducta", value: "mala_conducta" },
  ];

  const handleCloseSnackbar = (_, reason) => {
    if (reason === "clickaway") return;
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleSubmit = async () => {
    if (!texto.trim() || etiquetasSeleccionadas.length === 0) {
      setSnackbar({
        open: true,
        message: "Por favor ingrese un texto y seleccione al menos una etiqueta.",
        severity: "warning",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto_transcrito: texto,
          etiqueta: etiquetasSeleccionadas,
        }),
      });

      if (!res.ok) throw new Error("Error al enviar al backend");

      setSnackbar({
        open: true,
        message: "Enviado correctamente",
        severity: "success",
      });

      setTexto("");
      setEtiquetasSeleccionadas([]);
    } catch (err) {
      setSnackbar({
        open: true,
        message: "No se pudo enviar: " + err.message,
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="dataset-container">
        <Card className="dataset-card">
          <CardHeader
            title={
              <Typography variant="h5" className="dataset-title">
                Nueva muestra para el dataset
              </Typography>
            }
          />
          <CardContent>
           
            <TextField
              label="Texto transcrito"
              placeholder="Escribe aquí el texto..."
              multiline
              minRows={10}
              fullWidth
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              margin="normal"
              
              
            />

               
                < TextField
              select
              label="Selecciona etiquetas"
              fullWidth
              SelectProps={{
                multiple: true,
                renderValue: (selected) =>
                  etiquetas
                    .filter((opt) => selected.includes(opt.value))
                    .map((opt) => opt.ui)
                    .join(", "),
              }}
              value={etiquetasSeleccionadas}
              onChange={(e) => setEtiquetasSeleccionadas(e.target.value)}
              margin="normal"
            >
              {etiquetas.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  <Checkbox
                    checked={etiquetasSeleccionadas.includes(opt.value)}
                  />
                  <ListItemText primary={opt.ui} />
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="contained"
              fullWidth
              sx={{ mt: 3 }}
              endIcon={!loading && <SendIcon />}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Enviar"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

     
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
