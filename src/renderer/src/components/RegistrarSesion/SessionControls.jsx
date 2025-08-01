import React from 'react';
import {
  Button,
  Box,
  Collapse,
  TextField
} from '@mui/material';
import { PlayArrow, Stop, Add, Save } from '@mui/icons-material';

const SessionControls = ({
  sesionIniciada,
  registroHabilitado,
  puedeGuardar,
  detalle,
  mostrarNota,
  nota,
  setNota,
  setMostrarNota,
  toggleSesion,
  handleGuardar,
  handleGuardarNota
}) => {
  return (
    <>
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
    </>
  );
};

export default SessionControls;