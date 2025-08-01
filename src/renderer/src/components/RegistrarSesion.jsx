import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Grid,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Autocomplete,
  Snackbar,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { PlayArrow, Stop, Add, Save, Mic, MicOff } from '@mui/icons-material';
import Navbar from './Navbar';
import useSpeechToText from './useSpeechToText';

const RegistrarSesion = () => {
  // Estados principales
  const [busqueda, setBusqueda] = useState('');
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [pacienteTemporal, setPacienteTemporal] = useState(null);
  const [pacientesEncontrados, setPacientesEncontrados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [detalle, setDetalle] = useState('');
  const [registroHabilitado, setRegistroHabilitado] = useState(false);
  const [puedeGuardar, setPuedeGuardar] = useState(false);
  const [mostrarNota, setMostrarNota] = useState(false);
  const [nota, setNota] = useState('');
  const [sesionIniciada, setSesionIniciada] = useState(false);
  const [notas, setNotas] = useState([]);
  const [openConfirmacion, setOpenConfirmacion] = useState(false);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [mensajeAlerta, setMensajeAlerta] = useState('');
  const [editando, setEditando] = useState(false);

  // Hook de speech to text
  const {
    transcript,
    isRecording,
    isProcessing,
    error: errorMicrofono,
    startRecording,
    stopRecording,
    updateTranscript, // Usamos la nueva función
    clearTranscript
  } = useSpeechToText();

  // Sincronizar transcripción con el detalle
  useEffect(() => {
    if (!editando && transcript) {
      setDetalle(transcript);
    }
  }, [transcript, editando]);

  // Buscar pacientes
  const buscarPacientes = async (searchTerm) => {
    if (searchTerm.trim() === '') {
      setPacientesEncontrados([]);
      return;
    }

    setCargando(true);
    setError(null);
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/pacientes/buscar/?nombre=${encodeURIComponent(searchTerm)}`);
      if (!response.ok) {
        throw new Error('Error al buscar pacientes');
      }
      const data = await response.json();
      setPacientesEncontrados(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // Manejadores de autocomplete
  const handleInputChange = (event, value) => {
    setBusqueda(value);
    if (value) {
      buscarPacientes(value);
    } else {
      setPacientesEncontrados([]);
      setPacienteTemporal(null);
    }
  };

  const handleSelectPaciente = (event, value) => {
    if (value && typeof value === 'object') {
      // Si ya hay un paciente seleccionado y hay progreso, mostrar confirmación
      if (pacienteSeleccionado && (detalle || notas.length > 0)) {
        setPacienteTemporal(value);
        setOpenConfirmacion(true);
      } else {
        setPacienteTemporal(value);
      }
    }
  };

  // Confirmar o cancelar selección de paciente
  const handleConfirmarSeleccion = () => {
    if (pacienteTemporal) {
      setPacienteSeleccionado(pacienteTemporal);
      setRegistroHabilitado(true);
      setBusqueda('');
      setPacienteTemporal(null);
      setPacientesEncontrados([]);
    }
  };

  const handleCancelarSeleccion = () => {
    // Limpiar todo si confirman el cambio
    if (pacienteSeleccionado) {
      setDetalle('');
      setNotas([]);
      setPacienteSeleccionado(null);
      setRegistroHabilitado(false);
      setSesionIniciada(false);
      setPuedeGuardar(false);
      stopRecording();
      clearTranscript();
    }
    setPacienteTemporal(null);
    setOpenConfirmacion(false);
  };

  // Control de sesión y grabación
  const toggleSesion = async () => {
    if (sesionIniciada) {
      // Detener grabación
      stopRecording();
      setPuedeGuardar(true);
      setEditando(true); // Permitir edición al detener
    } else {
      // Iniciar grabación automáticamente
      setPuedeGuardar(false);
      setEditando(false); // Bloquear edición durante grabación
      await startRecording();
    }
    setSesionIniciada(!sesionIniciada);
  };


  // Manejar cambios manuales en el detalle
  const handleDetalleChange = (e) => {
    const newValue = e.target.value;
    setDetalle(newValue);
    updateTranscript(newValue); // Actualizar el transcript manualmente
    setEditando(true); // Marcar que el usuario está editando manualmente
  };

  // Guardar sesión
  const handleGuardar = async () => {
    if (puedeGuardar && pacienteSeleccionado && detalle.trim() !== '') {
      try {
        const fechaActual = new Date().toISOString().split('T')[0];
        const sesionData = {
          id_paciente: pacienteSeleccionado.id,
          fecha: fechaActual,
          detalle: detalle.trim()
        };
        const response = await fetch(`http://127.0.0.1:8000/sesiones/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(sesionData)
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || `Error al guardar sesión: ${response.status}`);
        }
        const sesionGuardada = await response.json();

        const promesasNotas = notas.map(async nota => {
          const notaData = {
            id_sesion: sesionGuardada.id,
            detalle: nota.detalle
          };
          const responseNota = await fetch(`http://127.0.0.1:8000/notas/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(notaData)
          });
          if (!responseNota.ok) {
            throw new Error(`Error al guardar nota`);
          }
          return await responseNota.json();
        });
        await Promise.all(promesasNotas);
        setMensajeAlerta('Sesión y notas guardadas correctamente');
        setOpenSuccess(true);
        setDetalle('');
        setNotas([]);
        setPuedeGuardar(false);
        setRegistroHabilitado(false);
        setPacienteSeleccionado(null);
        setSesionIniciada(false);
        clearTranscript();

      } catch (err) {
        setMensajeAlerta(err.message);
        setOpenError(true);
      }
    }
  };

  // Guardar nota adicional
  const handleGuardarNota = () => {
    if (nota.trim() === '') return;
    
    const nuevaNota = {
      id: Date.now(),
      detalle: nota.trim(),
      esNueva: true
    };
    
    setNotas([...notas, nuevaNota]);
    setNota('');
    setMostrarNota(false);
    setMensajeAlerta('Nota agregada');
    setOpenSuccess(true);
  };

  return (
    <>
      <Navbar />

      <Box px={4} display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <Paper elevation={6} sx={{ padding: 4, width: '100%', maxWidth: '1300px', backgroundColor: '#f3f3f3' }}>
          <Typography variant="h5" gutterBottom align="center">
            Registrar Terapia
          </Typography>

          {/* Buscador de pacientes */}
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <Autocomplete
                freeSolo
                id="buscar-paciente-autocomplete"
                disableClearable
                options={pacientesEncontrados}
                getOptionLabel={(option) => typeof option === 'string' ? option : option.nombre}
                inputValue={busqueda}
                onInputChange={handleInputChange}
                onChange={handleSelectPaciente}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Buscar paciente"
                    variant="outlined"
                    sx={{ backgroundColor: 'white' }}
                    InputProps={{
                      ...params.InputProps,
                      type: 'search',
                    }}
                  />
                )}
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.nombre} (Edad: {option.edad}, Escolaridad: {option.escolaridad})
                  </li>
                )}
                loading={cargando}
                loadingText="Buscando pacientes..."
                noOptionsText={busqueda ? "No se encontraron pacientes" : "Escribe para buscar pacientes"}
              />
              
              {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
            </Grid>

            <Grid item xs={12} sm={2}>
              <Button
                variant="contained"
                color={pacienteTemporal ? "primary" : "inherit"}
                onClick={handleConfirmarSeleccion}
                fullWidth
                sx={{ height: '100%' }}
                disabled={!pacienteTemporal}
              >
                {pacienteSeleccionado ? "Cambiar" : "Seleccionar"}
              </Button>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label="Paciente seleccionado"
                variant="outlined"
                fullWidth
                value={pacienteSeleccionado ? `${pacienteSeleccionado.nombre} (${pacienteSeleccionado.edad} años)` : ''}
                InputProps={{ readOnly: true }}
                sx={{ backgroundColor: 'white' }}
              />
            </Grid>
          </Grid>

          {/* Área de detalle de sesión */}
         
          <Box mt={4} position="relative">
            <TextField
              label="Detalle de la sesión"
              multiline
              rows={10}
              fullWidth
              variant="outlined"
              value={detalle}
              onChange={handleDetalleChange}
              disabled={!registroHabilitado || isRecording}
              sx={{ backgroundColor: 'white' }}
            />

            {registroHabilitado && (
              <IconButton
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  right: 16,
                  backgroundColor: isRecording ? '#ff4444' : '#4CAF50',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: isRecording ? '#cc0000' : '#2E7D32',
                  },
                  pointerEvents: 'none' 
                }}
                size="large"
              >
                {isRecording ? <Mic /> : <MicOff />}
              </IconButton>
            )}
          </Box>

          {/* Indicadores */}
          {isRecording && (
            <Box mt={1} display="flex" alignItems="center">
              <Box sx={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: 'red',
                mr: 1,
                animation: 'blink 1s infinite'
              }} />
              <Typography variant="caption" color="error">
                Grabando audio...
              </Typography>
            </Box>
          )}

          {/* Notas adicionales */}
          <Collapse in={mostrarNota}>
            <Box mt={2} sx={{ backgroundColor: 'white', p: 2, borderRadius: 1 }}>
              <TextField
                label="Agregar nota"
                multiline
                rows={2}
                fullWidth
                variant="outlined"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                sx={{ mb: 1 }}
              />
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={handleGuardarNota}
                sx={{ mr: 1 }}
              >
                Guardar nota
              </Button>
              <Button
                variant="outlined"
                onClick={() => setMostrarNota(false)}
              >
                Cancelar
              </Button>
            </Box>
          </Collapse>

          {/* Botones principales */}
          <Box mt={4} display="flex" justifyContent="space-between" flexWrap="wrap" gap={2}>
            <Button
              variant="contained"
              color={sesionIniciada ? 'secondary' : 'success'}
              startIcon={sesionIniciada ? <Stop /> : <PlayArrow />}
              onClick={toggleSesion}
              disabled={!registroHabilitado}
              sx={{ flexGrow: 1 }}
            >
              {sesionIniciada ? 'DETENER' : 'INICIAR'}
            </Button>

            <Button
              variant="contained"
              color="primary"
              onClick={handleGuardar}
              disabled={!puedeGuardar || !detalle.trim()}
              sx={{
                flexGrow: 1,
                backgroundColor: puedeGuardar ? '#1976d2' : '#cfd8dc',
                color: puedeGuardar ? 'white' : '#666',
              }}
            >
              GUARDAR SESIÓN
            </Button>

            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => setMostrarNota(!mostrarNota)}
              disabled={!registroHabilitado}
              sx={{ flexGrow: 1 }}
            >
              {mostrarNota ? 'OCULTAR NOTA' : 'AGREGAR NOTA'}
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* Diálogo de confirmación para cambiar paciente */}
      <Dialog open={openConfirmacion} onClose={() => setOpenConfirmacion(false)}>
        <DialogTitle>¿Cambiar de paciente?</DialogTitle>
        <DialogContent>
          <Typography>
            Al cambiar de paciente se perderá todo el progreso de la sesión actual.
            ¿Estás seguro que deseas continuar?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmacion(false)}>Cancelar</Button>
          <Button 
            onClick={handleCancelarSeleccion} 
            color="error"
            variant="contained"
          >
            Sí, cambiar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Alertas */}
      <Snackbar
        open={openSuccess}
        autoHideDuration={3000}
        onClose={() => setOpenSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setOpenSuccess(false)} severity="success">
          {mensajeAlerta}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openError}
        autoHideDuration={3000}
        onClose={() => setOpenError(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setOpenError(false)} severity="error">
          {mensajeAlerta}
        </Alert>
      </Snackbar>

      
    </>
  );
};

export default RegistrarSesion;