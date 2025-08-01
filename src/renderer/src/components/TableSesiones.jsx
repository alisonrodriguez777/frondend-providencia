import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper,
  IconButton,
  Tooltip,
  CircularProgress,
  Box,
  Typography,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Alert
} from '@mui/material';
import { Delete as DeleteIcon, Visibility as VisibilityIcon } from '@mui/icons-material';
import Navbar from './Navbar';
import VerSesion from './VerSesion'
export default function TableSesiones() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [sesionToDelete, setSesionToDelete] = useState(null);



  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedSesion, setSelectedSesion] = useState(null);


  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  
  const navigate = useNavigate();
  const URL = 'http://127.0.0.1:8000/sesiones/';

  useEffect(() => {        
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch(URL);
      
      if (response.status === 401) {
        navigate('/');
        return;
      }

      const jsonData = await response.json();
      setData(jsonData);
      setLoading(false);
      console.log(jsonData)
    } catch (error) {
      console.error('Error fetching data:', error);
      //setError('Error al cargar los datos');
      setLoading(false);
    }
  };

  const handleDeleteClick = (id, nombrePaciente) => {
    setSesionToDelete({ id, nombrePaciente });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(`${URL}${sesionToDelete.id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Error al eliminar la sesión');
      }

      setSnackbar({
        open: true,
        message: `Sesión del paciente ${sesionToDelete.nombrePaciente} eliminada correctamente`,
        severity: 'success'
      });
      
      fetchData(); // Refrescar los datos
    } catch (error) {
      console.error('Error deleting sesion:', error);
      setSnackbar({
        open: true,
        message: 'Error al eliminar la sesión',
        severity: 'error'
      });
    } finally {
      setDeleteConfirmOpen(false);
      setSesionToDelete(null);
    }
  };

  const handleViewClick = (sesion) => {
    setSelectedSesion(sesion);
    setViewModalOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Box display="flex"  justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <Typography color="error">{error}</Typography>
      </Box>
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
        sx={{
          margin: 'auto auto auto',
          backgroundColor: 'background.paper',
          borderRadius: 2,
          boxShadow: 3,
        }}
      >
        <TableContainer 
          component={Paper}
          sx={{
            width: '100%',
            overflow: 'auto',
            maxHeight: 'calc(100vh - 230px)',
            '& .MuiTable-root': {
              minWidth: '100%',
            },
            '&::-webkit-scrollbar': {
              width: '10px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'text.secondary',
              borderRadius: '4px',
            }
          }}
        >
          <Table 
            size="small"
            stickyHeader
            sx={{
              '& .MuiTableCell-root': {
                padding: '8px 12px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', width: '60%' }}>Nombre del Paciente</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '20%' }}>Fecha de Sesión</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '20%' }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((sesion) => (
                <TableRow key={sesion.id} hover>
                  <TableCell>{sesion.paciente?.nombre || 'Paciente no encontrado'}</TableCell>
                  <TableCell>
                    {new Date(sesion.fecha + 'T00:00:00').toLocaleDateString('es-ES')}
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Ver Sesión">
                      <IconButton 
                        size="small"
                        color="primary"
                        onClick={() => handleViewClick(sesion)}
                        sx={{ mr: 1 }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    
                    <Tooltip title="Eliminar">
                      <IconButton 
                        size="small"
                        color="error"
                        onClick={() => handleDeleteClick(sesion.id, sesion.paciente?.nombre || '')}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Diálogo de confirmación para eliminar */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro que deseas eliminar la sesión del paciente {sesionToDelete?.nombrePaciente}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      {selectedSesion && (
        <VerSesion
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          sesion={selectedSesion}
        />
      )}
    </>
  );
}