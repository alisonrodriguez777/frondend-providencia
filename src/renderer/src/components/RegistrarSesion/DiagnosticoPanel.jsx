import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Typography,
  Box,
  Paper,
  Divider,
  Slide
} from '@mui/material';
import { Alert, AlertTitle } from '@mui/material';
import ReactMarkdown from 'react-markdown';
import { MdOutlinePsychology } from 'react-icons/md';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const DiagnosticoPanel = ({
  generandoDiagnostico,
  estadoDiagnostico,
  diagnostico,
  errorDiagnostico,
  mostrarDiagnostico,
  setMostrarDiagnostico
}) => {
  const handleClose = () => {
    if (!generandoDiagnostico) {
      setMostrarDiagnostico(false);
    }
  };

  return (
    <Dialog
      open={mostrarDiagnostico}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={Transition}
      keepMounted
      sx={{
        '& .MuiDialog-container': {
          alignItems: 'flex-start',
          marginTop: '7vh'
        },
        '& .MuiPaper-root': {
          maxHeight: '75vh',
          borderRadius: 3,
          boxShadow: 6,
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <MdOutlinePsychology size={28} color="#3f51b5" />
        <Typography variant="h6" component="span">
          Resultado del posible diagnostico
        </Typography>
      </DialogTitle>

      <Divider />

      <DialogContent
        dividers
        sx={{
          overflowY: 'auto',
          flex: 1,
          px: 3
        }}
      >
        {generandoDiagnostico ? (
          <Box display="flex" flexDirection="column" alignItems="center" py={5}>
            <CircularProgress size={60} sx={{ mb: 3 }} />
            <Typography variant="body1" textAlign="center">
              {estadoDiagnostico || 'Analizando información...'}
            </Typography>
          </Box>
        ) : errorDiagnostico ? (
          <Alert severity="error">
            <AlertTitle>Error</AlertTitle>
            {errorDiagnostico}
          </Alert>
        ) : (
          <Box
            sx={{
              backgroundColor: '#f9f9f9',
              fontSize: '15px',
              lineHeight: 1.6
            }}
          >
            <ReactMarkdown
              components={{
                h1: ({ node, ...props }) => <Typography variant="h5" {...props} />,
                h2: ({ node, ...props }) => <Typography variant="h6" {...props} />,
                p: ({ node, ...props }) => <Typography paragraph {...props} />
              }}
            >
              {diagnostico}
            </ReactMarkdown>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleClose}
          variant="contained"
          color="primary"
          disabled={generandoDiagnostico}
        >
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DiagnosticoPanel;
