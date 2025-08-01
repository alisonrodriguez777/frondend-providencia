import React, { useEffect, useState } from 'react';
import {
  Box, Typography, TextField, Button, Paper, Autocomplete, Dialog,
  DialogTitle, DialogContent, DialogActions, Divider, CircularProgress,
  ToggleButton, ToggleButtonGroup
} from '@mui/material';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import ReactMarkdown from 'react-markdown';
import Navbar from './Navbar';

const GeneradorReporte = () => {
  const [sesiones, setSesiones] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [modo, setModo] = useState('paciente');
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [fechasSeleccionadas, setFechasSeleccionadas] = useState([]);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [sesionesFiltradas, setSesionesFiltradas] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pdfURL, setPdfURL] = useState('');
  const [pacientesEnRango, setPacientesEnRango] = useState([]);

  useEffect(() => {
    const fetchSesiones = async () => {
      try {
        const res = await fetch('http://localhost:8000/sesiones');
        const data = await res.json();
        setSesiones(data);
        const pacientesUnicos = Array.from(new Map(
          data.map(s => [s.paciente.id, s.paciente])
        ).values());
        setPacientes(pacientesUnicos);
      } catch (error) {
        console.error('Error al obtener sesiones:', error);
      }
    };
    fetchSesiones();
  }, []);

  useEffect(() => {
    let filtradas = [];
    if (modo === 'paciente' && pacienteSeleccionado) {
      filtradas = sesiones
        .filter(s => s.paciente.id === pacienteSeleccionado.id &&
          (fechasSeleccionadas.length === 0 || fechasSeleccionadas.includes(s.fecha)));
    } else if (modo === 'rango' && fechaInicio && fechaFin) {
      filtradas = sesiones.filter(s => s.fecha >= fechaInicio && s.fecha <= fechaFin);
      const pacientesUnicos = Array.from(new Map(
        filtradas.map(s => [s.paciente.id, s.paciente])
      ).values());
      setPacientesEnRango(pacientesUnicos);
    }
    setSesionesFiltradas(filtradas.sort((a, b) => new Date(a.fecha) - new Date(b.fecha)));
  }, [modo, pacienteSeleccionado, fechasSeleccionadas, fechaInicio, fechaFin, sesiones]);

  const generarPDF = async () => {
    setLoading(true);
    const pdf = new jsPDF('p', 'mm', 'a4');

    for (let i = 0; i < sesionesFiltradas.length; i++) {
      const sesion = sesionesFiltradas[i];
      const contenedor = document.getElementById(`contenido-${i}`);
      await new Promise(resolve => setTimeout(resolve, 100));
      const canvas = await html2canvas(contenedor, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgProps = pdf.getImageProperties(imgData);
      const width = pdf.internal.pageSize.getWidth();
      const height = (imgProps.height * width) / imgProps.width;
      if (i !== 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
    }

    const blob = pdf.output('blob');
    const url = URL.createObjectURL(blob);
    setPdfURL(url);
    setOpenModal(true);
    setLoading(false);
  };

  return (
    <>
      <Navbar />
      <Box display="flex" flexDirection="column" alignItems="center" gap={4} p={4}>
        

        <Paper elevation={3} sx={{ p: 3, width: '100%', maxWidth: 800 }}>
          <Box display="flex" flexDirection="column" gap={2}>
            <ToggleButtonGroup
              value={modo}
              exclusive
              onChange={(e, newModo) => {
                if (newModo) {
                  setModo(newModo);
                  setSesionesFiltradas([]);
                }
              }}
              fullWidth
            >
              <ToggleButton value="paciente">Por Paciente</ToggleButton>
              <ToggleButton value="rango">Por Rango de Fechas</ToggleButton>
            </ToggleButtonGroup>

            {modo === 'paciente' ? (
              <>
                <Autocomplete
                  options={pacientes}
                  getOptionLabel={(option) => option.nombre}
                  value={pacienteSeleccionado}
                  onChange={(e, nuevo) => {
                    setPacienteSeleccionado(nuevo);
                    setFechasSeleccionadas([]);
                  }}
                  renderInput={(params) => <TextField {...params} label="Seleccionar paciente" />}
                />

                <Autocomplete
                  multiple
                  options={[...new Set(sesiones.filter(s => s.paciente.id === pacienteSeleccionado?.id).map(s => s.fecha))]}
                  value={fechasSeleccionadas}
                  onChange={(e, nuevo) => setFechasSeleccionadas(nuevo)}
                  renderInput={(params) => <TextField {...params} label="Seleccionar fechas de sesión" />}
                />
              </>
            ) : (
              <>
                <TextField
                  label="Fecha inicio"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                />
                <TextField
                  label="Fecha fin"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                />
                {pacientesEnRango.length > 0 && (
                  <Box>
                    <Typography variant="subtitle1">Pacientes en el rango:</Typography>
                    <ul>
                      {pacientesEnRango.map((p) => (
                        <li key={p.id}>{p.nombre}</li>
                      ))}
                    </ul>
                  </Box>
                )}
              </>
            )}

            <Button
              variant="contained"
              onClick={generarPDF}
              disabled={sesionesFiltradas.length === 0 || loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Generar Reporte PDF'}
            </Button>
          </Box>
        </Paper>

        <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
          <DialogTitle>Vista previa del reporte</DialogTitle>
          <DialogContent>
            <iframe
              src={pdfURL}
              title="Reporte PDF"
              width="100%"
              height="500px"
              style={{ border: '1px solid #ccc' }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenModal(false)}>Cerrar</Button>
            <Button variant="contained" onClick={() => {
              const a = document.createElement('a');
              a.href = pdfURL;
              a.download = 'reporte_sesiones.pdf';
              a.click();
            }}>
              Descargar PDF
            </Button>
          </DialogActions>
        </Dialog>

        {/* Contenido oculto para PDF */}
        <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
          {sesionesFiltradas.map((sesion, i) => (
            <div key={i} id={`contenido-${i}`} style={{ width: '800px', padding: '20px' }}>
              <Typography variant="h6" gutterBottom>
                Reporte de Sesión - {sesion.fecha}
              </Typography>
              <Typography variant="body1">
                <strong>Paciente:</strong> {sesion.paciente.nombre} (Edad: {sesion.paciente.edad})
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>Detalle:</strong><br /> {sesion.detalle}
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>Diagnóstico:</strong><br />
                <ReactMarkdown>{sesion.diagnostico}</ReactMarkdown>
              </Typography>
              <Divider sx={{ my: 2 }} />
            </div>
          ))}
        </div>
      </Box>
    </>
  );
};

export default GeneradorReporte;
