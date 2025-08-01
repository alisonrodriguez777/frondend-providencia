import React from 'react';
import {
  TextField,
  Box,
  Typography,
  IconButton
} from '@mui/material';
import { Mic, MicOff } from '@mui/icons-material';

const SessionDetail = ({
  detalle,
  registroHabilitado,
  isRecording,
  handleDetalleChange,
  editando
}) => {
  return (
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
  );
};

export default SessionDetail;