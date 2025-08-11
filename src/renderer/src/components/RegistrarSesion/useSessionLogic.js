import { useState } from 'react';
import useSpeechToText from '../useSpeechToText';
export const useSessionLogic = () => {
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

  const [generandoDiagnostico, setGenerandoDiagnostico] = useState(false);
  const [diagnostico, setDiagnostico] = useState('');
  const [errorDiagnostico, setErrorDiagnostico] = useState(null);
  const [estadoDiagnostico, setEstadoDiagnostico] = useState('');
  const [mostrarDiagnostico, setMostrarDiagnostico] = useState(false);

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

  const buscarPacientes = async (searchTerm) => {
    if (searchTerm.trim() === '') {
      setPacientesEncontrados([]);
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const response = await fetch(`http://127.0.0.1:8000/pacientes/buscar/?nombre=${encodeURIComponent(searchTerm)}`);
      if (!response.ok) throw new Error('Error al buscar pacientes');
      const data = await response.json();
      setPacientesEncontrados(data);
    } catch (err) {
      setError('error al buscar el paciente');
    } finally {
      setCargando(false);
    }
  };

  const handleInputChange = (event, value) => {
    setBusqueda(value);
    if (value) buscarPacientes(value);
    else {
      setPacientesEncontrados([]);
      setPacienteTemporal(null);
    }
  };

  const handleSelectPaciente = (event, value) => {
    if (value && typeof value === 'object') {
      if (pacienteSeleccionado && (detalle || notas.length > 0)) {
        setPacienteTemporal(value);
        setOpenConfirmacion(true);
      } else {
        setPacienteTemporal(value);
      }
    }
  };

  const handleConfirmarSeleccion = () => {
    if (pacienteTemporal) {
      setDetalle('');
      setNotas([]);
      setNota('');
      setEditando(false);
      setPacienteSeleccionado(pacienteTemporal);
      setRegistroHabilitado(true);
      setBusqueda('');
      setPacienteTemporal(null);
      setPacientesEncontrados([]);
    }
  };

  const handleCancelarSeleccion = () => {
    if (pacienteSeleccionado) {
      setDetalle('');
      setNotas([]);
      setPacienteSeleccionado(null);
      setRegistroHabilitado(false);
      setSesionIniciada(false);
      setPuedeGuardar(false);
    }
    setPacienteTemporal(null);
    setOpenConfirmacion(false);
  };

  const toggleSesion = async (startRecording, stopRecording) => {
    if (sesionIniciada) {
      stopRecording();
      setPuedeGuardar(true);
      setEditando(true);
    } else {
      setPuedeGuardar(false);
      setEditando(false);
      await startRecording();
    }
    setSesionIniciada(!sesionIniciada);
  };

  const handleDetalleChange = (e, updateTranscript) => {
    const newValue = e.target.value;
    setDetalle(newValue);

    if (newValue.trim()) {
      updateTranscript(newValue);
    }

    setEditando(true);
  };

  const handleGuardar = async () => {
    if (!puedeGuardar || !pacienteSeleccionado || !detalle.trim()) return;

    try {
      setErrorDiagnostico(null);
      setDiagnostico('');
      setGenerandoDiagnostico(true);
      setEstadoDiagnostico('Generando y guardando sesión...');
      setMostrarDiagnostico(true);

      // const fechaActual = new Date().toISOString().split('T')[0];
      const fechaActual = new Date().toLocaleDateString('es-CL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).split('/').reverse().join('-');
      const sesionData = {
        id_paciente: pacienteSeleccionado.id,
        fecha: fechaActual,
        detalle: detalle.trim()
      };

      const response = await fetch(`http://127.0.0.1:8000/sesiones/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sesionData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Error al guardar sesión: ${response.status}`);
      }

      const sesionGuardada = await response.json();

      if (!sesionGuardada.diagnostico) {
        throw new Error('No se pudo generar el diagnóstico');
      }

      if (notas.length > 0) {
        await Promise.all(notas.map(async nota => {
          const notaData = {
            id_sesion: sesionGuardada.id,
            detalle: nota.detalle
          };
          const responseNota = await fetch(`http://127.0.0.1:8000/notas/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(notaData)
          });
          if (!responseNota.ok) throw new Error(`Error al guardar nota`);
        }));
      }

      setDiagnostico(sesionGuardada.diagnostico);
      setMensajeAlerta('Sesión guardada correctamente');
      setOpenSuccess(true);

      // ✅ Limpiar todos los campos
      resetSession();

    } catch (err) {
      setErrorDiagnostico(err.message);
      setMensajeAlerta(err.message);
      setOpenError(true);
    } finally {
      setGenerandoDiagnostico(false);
      setEstadoDiagnostico('');
    }
  };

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

  const resetSession = () => {
    setDetalle('');
    setNotas([]);
    setPuedeGuardar(false);
    setRegistroHabilitado(false);
    setPacienteSeleccionado(null);
    setSesionIniciada(false);
  };

  const resetSessionCompleta = () => {
    setDetalle('');
    setNotas([]);
    setNota('');
    setBusqueda('');
    setPacientesEncontrados([]);
    setPacienteSeleccionado(null);
    setPacienteTemporal(null);
    setRegistroHabilitado(false);
    setPuedeGuardar(false);
    setSesionIniciada(false);
    setEditando(false);
    setMostrarNota(false);
    // clearTranscript?.(); // Descomenta esto si usas limpieza de transcripción por voz
  };

  return {
    // Estados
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

    // Funciones setters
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

    // Funciones principales
    buscarPacientes,
    handleInputChange,
    handleSelectPaciente,
    handleConfirmarSeleccion,
    handleCancelarSeleccion,
    toggleSesion,
    handleDetalleChange,
    handleGuardar,
    handleGuardarNota,
    resetSession,

    generandoDiagnostico,
    diagnostico,
    errorDiagnostico,
    estadoDiagnostico,
    mostrarDiagnostico,

    setMostrarDiagnostico,
  };
};
