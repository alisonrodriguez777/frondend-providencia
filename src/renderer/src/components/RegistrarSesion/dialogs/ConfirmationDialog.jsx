// dialogs/ConfirmationDialog.jsx
import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography
} from '@mui/material';

const ConfirmationDialog = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>¿Cambiar de paciente?</DialogTitle>
      <DialogContent>
        <Typography>
          Al cambiar de paciente se perderá todo el progreso de la sesión actual.
          ¿Estás seguro que deseas continuar?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          Sí, cambiar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;

