import React, { useEffect, useState } from 'react';
import { 
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Button, CircularProgress, Snackbar, Alert, Tooltip, Dialog,
  DialogTitle, DialogContent, Typography, DialogActions
} from '@mui/material';
import { CheckCircle } from '@mui/icons-material';
import Navbar from './Navbar';

export default function ArchivadosTable() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  const [desarchivarModalOpen, setDesarchivarModalOpen] = useState(false);
  const [pacienteToDesarchivar, setPacienteToDesarchivar] = useState(null);

  const PACIENTES_ARCHIVADOS_URL = 'http://127.0.0.1:8000/pacientes/archivados/';
  const DESARCHIVAR_URL = 'http://127.0.0.1:8000/pacientes/';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(PACIENTES_ARCHIVADOS_URL);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const jsonData = await response.json();
      
      
      if (Array.isArray(jsonData)) {
        setData(jsonData);
      } else {
        console.error('La respuesta no es un array:', jsonData);
        setError('Formato de datos incorrecto');
        setData([]);
      }
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDesarchivarClick = (paciente) => {
    setPacienteToDesarchivar(paciente);
    setDesarchivarModalOpen(true);
  };

  const handleDesarchivarConfirm = async () => {
    try {
      const response = await fetch(`${DESARCHIVAR_URL}${pacienteToDesarchivar.id}/desarchivar`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: true })
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      setSnackbar({
        open: true,
        message: `Paciente ${pacienteToDesarchivar.nombre} desarchivado correctamente`,
        severity: 'success'
      });

      setDesarchivarModalOpen(false);
      setPacienteToDesarchivar(null);
      fetchData(); 
      
    } catch (error) {
      console.error('Error al desarchivar:', error);
      setSnackbar({ 
        open: true, 
        message: `Error al desarchivar el paciente: ${error.message}`, 
        severity: 'error' 
      });
    }
  };

  const handleCloseModal = () => {
    setDesarchivarModalOpen(false);
    setPacienteToDesarchivar(null);
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <Box 
          maxWidth="790px" 
          mx="auto" 
          px={4} 
          p={2} 
          display="flex" 
          flexDirection="column" 
          alignItems="center" 
          justifyContent="center"
          sx={{ margin: 'auto auto auto', backgroundColor: 'background.paper', borderRadius: 2, boxShadow: 3 }}
        >
          <Alert severity="error" sx={{ width: '100%' }}>
            Error al cargar pacientes archivados: {error}
            <Button onClick={fetchData} sx={{ ml: 2 }} variant="outlined" size="small">
              Reintentar
            </Button>
          </Alert>
        </Box>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Box 
        maxWidth="790px" 
        mx="auto" 
        px={4} 
        p={2} 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center"
        sx={{ margin: 'auto auto auto', backgroundColor: 'background.paper', borderRadius: 2, boxShadow: 3 }}
      >
        <Typography variant="h5" component="h1" sx={{ mb: 2, fontWeight: 'bold', color: 'text.primary' }}>
          Pacientes Archivados ({data.length})
        </Typography>

        {data.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px" sx={{ width: '100%' }}>
            <Paper sx={{ p: 4, textAlign: 'center', width: '100%' }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No hay pacientes archivados
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Los pacientes archivados aparecerán aquí cuando sean desactivados
              </Typography>
            </Paper>
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ width: '100%', maxHeight: 'calc(100vh - 230px)' }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Nombre</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Fecha Ingreso</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Edad</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Unidad Educativa</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((paciente) => (
                  <TableRow key={paciente.id} hover sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}>
                    <TableCell>{paciente.nombre}</TableCell>
                    <TableCell>
                      {new Date(paciente.fecha_ingreso + 'T00:00:00').toLocaleDateString('es-ES')}
                    </TableCell>
                    <TableCell>{paciente.edad}</TableCell>
                    <TableCell>{paciente.unidad_educativa}</TableCell>
                    <TableCell>
                      <Tooltip title="Desarchivar paciente">
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<CheckCircle />}
                          onClick={() => handleDesarchivarClick(paciente)}
                          sx={{
                            backgroundColor: '#dfc221ff',
                            color: 'white',
                            '&:hover': {
                              backgroundColor: '#c6ad20ff',
                            },
                            fontWeight: 'medium',
                            textTransform: 'none'
                          }}
                        >
                          Desarchivar
                        </Button>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        
        <Dialog 
          open={desarchivarModalOpen} 
          onClose={handleCloseModal}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ fontWeight: 'bold', color: '#1858b8ff' }}>
            <CheckCircle sx={{ mr: 1, verticalAlign: 'middle' }} />
            Confirmar Desarchivado
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mt: 1 }}>
              ¿Estás seguro que deseas desarchivar al paciente{' '}
              <strong>{pacienteToDesarchivar?.nombre}</strong>?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              El paciente volverá a aparecer en la lista principal de pacientes activos.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button 
              onClick={handleCloseModal} 
              variant="outlined"
              sx={{ 
                textTransform: 'none',
                fontWeight: 'medium'
              }}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleDesarchivarConfirm} 
              variant="contained"
              sx={{
                backgroundColor: '#dfc221ff',
                '&:hover': {
                  backgroundColor: '#dfc221ff',
                },
                textTransform: 'none',
                fontWeight: 'medium'
              }}
            >
              Desarchivar
            </Button>
          </DialogActions>
        </Dialog>
      </Box>

     
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}