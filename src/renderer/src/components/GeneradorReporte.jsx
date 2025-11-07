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
  
  // Configuración
  const margen = 20;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const contentWidth = pageWidth - (margen * 2);
  let yPosition = margen;
  let pacienteAnterior = null;

  const agregarNuevaPagina = () => {
    pdf.addPage();
    yPosition = margen;
  };

  const verificarEspacio = (alturaNecesaria) => {
    if (yPosition + alturaNecesaria > pageHeight - margen) {
      agregarNuevaPagina();
    }
  };

  const agregarTexto = (texto, fontSize, isBold = false, color = [0, 0, 0]) => {
    pdf.setFontSize(fontSize);
    pdf.setTextColor(color[0], color[1], color[2]);
    pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
    
    const lineas = pdf.splitTextToSize(texto, contentWidth);
    const alturaLinea = fontSize * 0.35; // Conversión aproximada de puntos a mm
    const alturaTotal = lineas.length * alturaLinea + 2;
    
    verificarEspacio(alturaTotal);
    
    lineas.forEach((linea) => {
      pdf.text(linea, margen, yPosition);
      yPosition += alturaLinea;
    });
    
    yPosition += 2; // Espaciado después del texto
  };

  const agregarLinea = () => {
    verificarEspacio(5);
    pdf.setDrawColor(200, 200, 200);
    pdf.line(margen, yPosition, pageWidth - margen, yPosition);
    yPosition += 5;
  };

  // Procesar markdown simple (solo negrita y listas)
  const procesarMarkdown = (texto) => {
  if (!texto) return;

  const lineas = texto.split('\n');

  lineas.forEach((linea) => {
    const lineaTrim = linea.trim();

    // Títulos
    if (lineaTrim.startsWith('### ')) {
      agregarTexto(lineaTrim.replace('### ', ''), 12, true);
    } else if (lineaTrim.startsWith('## ')) {
      agregarTexto(lineaTrim.replace('## ', ''), 14, true);
    } else if (lineaTrim.startsWith('# ')) {
      agregarTexto(lineaTrim.replace('# ', ''), 16, true);
    }
    // Listas
    else if (lineaTrim.startsWith('- ') || lineaTrim.startsWith('* ') || lineaTrim.startsWith('•')) {
      agregarLineaMixta('• ' + lineaTrim.substring(2));
    }
    // Texto con posibles negritas
    else if (lineaTrim.includes('**')) {
      agregarLineaMixta(lineaTrim);
    }
    // Texto normal
    else if (lineaTrim) {
      agregarTexto(lineaTrim, 10);
    } else {
      yPosition += 3; // espacio para líneas vacías
    }
  });
};
const agregarLineaMixta = (texto, fontSize = 10) => {
  const regex = /(\*\*.*?\*\*|[^\*]+)/g; // Detecta negrita o normal
  const partes = texto.match(regex) || [texto];

  pdf.setFontSize(fontSize);
  const alturaLinea = fontSize * 0.35; // altura uniforme

  let xPos = margen; // posición horizontal inicial

  verificarEspacio(alturaLinea + 2);

  partes.forEach((parte) => {
    const esNegrita = parte.startsWith('**') && parte.endsWith('**');
    const textoLimpio = esNegrita ? parte.slice(2, -2) : parte;

    pdf.setFont('helvetica', esNegrita ? 'bold' : 'normal');

    const palabras = textoLimpio.split(' ');
    palabras.forEach((palabra, index) => {
      const espacio = index > 0 ? ' ' : '';
      const palabraCompleta = espacio + palabra;
      const anchoPalabra = pdf.getTextWidth(palabraCompleta);

      // Si supera el ancho de la página, saltar a nueva línea
      if (xPos + anchoPalabra > pageWidth - margen) {
        yPosition += alturaLinea;
        verificarEspacio(alturaLinea + 2);
        xPos = margen;
      }

      pdf.text(palabraCompleta, xPos, yPosition);
      xPos += anchoPalabra;
    });
  });

  yPosition += alturaLinea + 2; // espaciado después de la línea
};


  // Generar contenido para cada sesión
  for (let i = 0; i < sesionesFiltradas.length; i++) {
    const sesion = sesionesFiltradas[i];
    
    // Si cambió el paciente, nueva página
    if (modo === 'rango' && pacienteAnterior && pacienteAnterior !== sesion.paciente.id) {
      agregarNuevaPagina();
    }
    
    pacienteAnterior = sesion.paciente.id;
    
    // Título de la sesión
    agregarTexto('Reporte de Sesión', 16, true, [25, 118, 210]);
    yPosition += 2;
    
    // Información básica
    agregarTexto(`Fecha: ${sesion.fecha}`, 11, true);
    agregarTexto(`Paciente: ${sesion.paciente.nombre}`, 11, true);
    agregarTexto(`Edad: ${sesion.paciente.edad} años`, 11);
    
    agregarLinea();
    
    // Detalle de la sesión
    agregarTexto('Detalle de la sesión:', 12, true);
    agregarTexto(sesion.detalle || 'No hay detalles registrados', 10);
    
    agregarLinea();
    
    // Diagnóstico
    agregarTexto('Diagnóstico:', 12, true);
    procesarMarkdown(sesion.diagnostico || 'No hay diagnóstico registrado');
    
    // Separador entre sesiones (solo si no es la última)
    if (i < sesionesFiltradas.length - 1) {
      yPosition += 5;
      agregarLinea();
      yPosition += 5;
    }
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
