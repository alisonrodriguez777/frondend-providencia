import React from 'react';
import {
  Box,
  Paper,
  Typography
} from '@mui/material';
import Navbar from '../Navbar';
import useSpeechToText from '../useSpeechToText';
import { useSessionLogic } from './useSessionLogic';
import PacienteSearch from './PacienteSearch';
import SessionDetail from './SessionDetail';
import SessionControls from './SessionControls';
import ConfirmationDialog from './dialogs/ConfirmationDialog';
import SuccessAlert from './alerts/SuccessAlert';
import ErrorAlert from './alerts/ErrorAlert';
import DiagnosticoPanel from './DiagnosticoPanel';

const RegistrarSesion = () => {
  const {
    transcript,
    isRecording,
    isProcessing,
    error: errorMicrofono,
    startRecording,
    stopRecording,
    updateTranscript,
    clearTranscript
  } = useSpeechToText();

  const {
    // Estados existentes
    busqueda,
    pacienteSeleccionado,
    pacienteTemporal,
    pacientesEncontrados,
    cargando,
    error,
    detalle,
    registroHabilitado,
    puedeGuardar,
    mostrarNota,
    nota,
    sesionIniciada,
    notas,
    openConfirmacion,
    openSuccess,
    openError,
    mensajeAlerta,
    editando,

    // Nuevos estados para diagnóstico
    generandoDiagnostico,
    diagnostico,
    errorDiagnostico,
    estadoDiagnostico,
    mostrarDiagnostico,

    // Funciones existentes
    setBusqueda,
    setPacienteSeleccionado,
    setPacienteTemporal,
    setPacientesEncontrados,
    setCargando,
    setError,
    setDetalle,
    setRegistroHabilitado,
    setPuedeGuardar,
    setMostrarNota,
    setNota,
    setSesionIniciada,
    setNotas,
    setOpenConfirmacion,
    setOpenSuccess,
    setOpenError,
    setMensajeAlerta,
    setEditando,

    // Nueva función para diagnóstico
    setMostrarDiagnostico,

    // Resto de funciones
    buscarPacientes,
    handleInputChange,
    handleSelectPaciente,
    handleConfirmarSeleccion,
    handleCancelarSeleccion,
    handleGuardar,
    handleGuardarNota,
    resetSession
  } = useSessionLogic();

  // Sincronizar transcripción con el detalle
  React.useEffect(() => {
    if (!editando && transcript) {
      setDetalle(transcript);
    }
  }, [transcript, editando]);

  // Modificar toggleSesion para manejar clearTranscript
  const toggleSesion = async () => {
    if (sesionIniciada) {
      stopRecording();
      setPuedeGuardar(true);
      setEditando(true);
    } else {
      // ✅ Solo limpiar si el usuario no editó manualmente
      if (!editando) {
        clearTranscript();
      }
      setPuedeGuardar(false);
      setEditando(false);
      await startRecording();
    }
    setSesionIniciada(!sesionIniciada);
  };

  const handleDetalleChange = (e) => {
    const newValue = e.target.value;
    setDetalle(newValue);
    updateTranscript(newValue);
    setEditando(true);
  };

  return (
    <>
      <Navbar />

      <Box px={4} display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <Paper elevation={6} sx={{ padding: 4, width: '100%', maxWidth: '1300px', backgroundColor: '#f3f3f3' }}>
          <Typography variant="h5" gutterBottom align="center">
            Registrar Terapia
          </Typography>

          <PacienteSearch
            busqueda={busqueda}
            pacientesEncontrados={pacientesEncontrados}
            cargando={cargando}
            error={error}
            pacienteSeleccionado={pacienteSeleccionado}
            pacienteTemporal={pacienteTemporal}
            handleInputChange={handleInputChange}
            handleSelectPaciente={handleSelectPaciente}
            handleConfirmarSeleccion={handleConfirmarSeleccion}
          />

          <SessionDetail
            detalle={detalle}
            registroHabilitado={registroHabilitado}
            isRecording={isRecording}
            handleDetalleChange={handleDetalleChange}
            editando={editando}
          />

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

          <SessionControls
            sesionIniciada={sesionIniciada}
            registroHabilitado={registroHabilitado}
            puedeGuardar={puedeGuardar}
            detalle={detalle}
            mostrarNota={mostrarNota}
            nota={nota}
            setNota={setNota}
            setMostrarNota={setMostrarNota}
            toggleSesion={toggleSesion}
            handleGuardar={handleGuardar}
            handleGuardarNota={handleGuardarNota}
          />
        </Paper>
      </Box>

      <ConfirmationDialog
        open={openConfirmacion}
        onClose={() => setOpenConfirmacion(false)}
        onConfirm={handleCancelarSeleccion}
      />

      <SuccessAlert
        open={openSuccess}
        message={mensajeAlerta}
        onClose={() => setOpenSuccess(false)}
      />

      <ErrorAlert
        open={openError}
        message={mensajeAlerta}
        onClose={() => setOpenError(false)}
      />
      <DiagnosticoPanel
        generandoDiagnostico={generandoDiagnostico}
        estadoDiagnostico={estadoDiagnostico}
        diagnostico={diagnostico}
        errorDiagnostico={errorDiagnostico}
        puedeGuardar={puedeGuardar}
        detalle={detalle}
        mostrarDiagnostico={mostrarDiagnostico}
        setMostrarDiagnostico={setMostrarDiagnostico}
      />
    </>
  );
};

export default RegistrarSesion;