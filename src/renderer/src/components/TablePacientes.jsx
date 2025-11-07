import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Tooltip, CircularProgress, Box, Typography, Button,
  TextField, Dialog, DialogActions, DialogContent, DialogTitle,
  Snackbar, Alert, Checkbox, FormControlLabel, List, ListItem,
  ListItemText, ListItemSecondaryAction, LinearProgress, Chip,
  Avatar, Divider
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  CloudUpload,
  Delete,
  CheckCircle
} from '@mui/icons-material';
import Navbar from './Navbar';

export default function PacientesTable() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [currentPaciente, setCurrentPaciente] = useState(null);
  const [pacienteToDelete, setPacienteToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [antecedentes, setAntecedentes] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();
  const PACIENTES_URL = 'http://127.0.0.1:8000/pacientes/';
  const ANTECEDENTES_URL = 'http://127.0.0.1:8000/antecedentes/';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch(PACIENTES_URL);

      if (response.status === 401) {
        navigate('/');
        return;
      }

      const jsonData = await response.json();
      setData(jsonData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);

      setLoading(false);
    }
  };

  const fetchAntecedentes = async (pacienteId) => {
    try {
      const response = await fetch(`${ANTECEDENTES_URL}paciente/${pacienteId}`);
      if (!response.ok) throw new Error('Error al cargar antecedentes');
      const data = await response.json();
      setAntecedentes(data);
    } catch (error) {
      console.error('Error fetching antecedentes:', error);
      setSnackbar({
        open: true,
        message: 'Error al cargar los antecedentes médicos',
        severity: 'error'
      });
    }
  };

  // Función para calcular la edad
  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return '';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad.toString();
  };

  // Validar que una fecha no sea futura
  const validarFechaNoFutura = (fecha) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return new Date(fecha) <= hoy;
  };

  // Validar que solo contiene letras y espacios
  const validarSoloLetras = (value) => {
    return /^[A-Za-záéíóúñÁÉÍÓÚÑ\s]+$/.test(value);
  };

  const handleDeleteClick = (id, nombre) => {
    setPacienteToDelete({ id, nombre });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(`${PACIENTES_URL}${pacienteToDelete.id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Error al eliminar el paciente');
      }

      setSnackbar({
        open: true,
        message: `Paciente ${pacienteToDelete.nombre} eliminado correctamente`,
        severity: 'success'
      });

      fetchData();
    } catch (error) {
      console.error('Error deleting paciente:', error);
      setSnackbar({
        open: true,
        message: 'Error al eliminar el paciente',
        severity: 'error'
      });
    } finally {
      setDeleteConfirmOpen(false);
      setPacienteToDelete(null);
    }
  };

  const handleEditClick = async (paciente) => {
    setCurrentPaciente({ ...paciente });
    await fetchAntecedentes(paciente.id);
    setNewFiles([]);
    setUploadProgress({});
    setEditModalOpen(true);
  };

  const handleFileChange = (e) => {
    setNewFiles([...e.target.files]);
  };

  const removeNewFile = (index) => {
    const updatedFiles = [...newFiles];
    updatedFiles.splice(index, 1);
    setNewFiles(updatedFiles);
  };

  const deleteAntecedente = async (id) => {
    try {
      const response = await fetch(`${ANTECEDENTES_URL}${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Error al eliminar el antecedente');
      }

      setSnackbar({
        open: true,
        message: 'Antecedente eliminado correctamente',
        severity: 'success'
      });

      fetchAntecedentes(currentPaciente.id);
    } catch (error) {
      console.error('Error deleting antecedente:', error);
      setSnackbar({
        open: true,
        message: 'Error al eliminar el antecedente',
        severity: 'error'
      });
    }
  };

  const uploadNewFiles = async () => {
    // Si no hay archivos nuevos, no hagas nada.
    if (newFiles.length === 0) return true;

    setUploading(true);
    try {
      for (const file of newFiles) {
        const formData = new FormData();
        formData.append('archivo', file);
        // 👇 CAMBIO 1: Añade el ID del paciente al FormData.
        // Asegúrate de que 'currentPaciente.id' tenga el valor correcto.
        formData.append('id_paciente', currentPaciente.id);

        const xhr = new XMLHttpRequest();

        await new Promise((resolve, reject) => {
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const progress = Math.round((event.loaded * 100) / event.total);
              setUploadProgress(prev => ({
                ...prev,
                [file.name]: progress
              }));
            }
          };

          // 👇 CAMBIO 2: Usa la URL base sin parámetros.
          xhr.open('POST', ANTECEDENTES_URL, true);

          xhr.onload = () => {
            // Un status 201 (Created) también es un éxito.
            if (xhr.status === 200 || xhr.status === 201) {
              resolve();
            } else {
              // Incluye el detalle del error para facilitar el diagnóstico.
              reject(new Error(`Error al subir ${file.name}: ${xhr.responseText}`));
            }
          };
          xhr.onerror = () => reject(new Error('Error de conexión. Revisa el servidor y la configuración de CORS.'));

          // El FormData ahora se envía con el archivo y el ID del paciente.
          xhr.send(formData);
        });
      }
      // Si todo sale bien, puedes mostrar un mensaje de éxito.
      setSnackbar({
        open: true,
        message: 'Archivos subidos correctamente',
        severity: 'success'
      });
      return true;
    } catch (error) {
      console.error('Error al subir archivos:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Error al subir algunos archivos',
        severity: 'error'
      });
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    // Validar campos requeridos
    const requiredFields = ['nombre', 'fecha_nacimiento', 'edad', 'escolaridad', 'unidad_educativa', 'fecha_ingreso'];
    const emptyFields = requiredFields.filter(field => !currentPaciente[field]);

    if (emptyFields.length > 0) {
      setSnackbar({
        open: true,
        message: 'Todos los campos son requeridos',
        severity: 'error'
      });
      return;
    }

    // Validar campos de solo letras
    if (!validarSoloLetras(currentPaciente.nombre)) {
      setSnackbar({
        open: true,
        message: 'El nombre solo puede contener letras',
        severity: 'error'
      });
      return;
    }

    if (!validarSoloLetras(currentPaciente.unidad_educativa)) {
      setSnackbar({
        open: true,
        message: 'La unidad educativa solo puede contener letras',
        severity: 'error'
      });
      return;
    }

    // Validar fechas
    if (!validarFechaNoFutura(currentPaciente.fecha_nacimiento)) {
      setSnackbar({
        open: true,
        message: 'La fecha de nacimiento no puede ser futura',
        severity: 'error'
      });
      return;
    }

    if (!validarFechaNoFutura(currentPaciente.fecha_ingreso)) {
      setSnackbar({
        open: true,
        message: 'La fecha de ingreso no puede ser futura',
        severity: 'error'
      });
      return;
    }

    if (new Date(currentPaciente.fecha_ingreso) < new Date(currentPaciente.fecha_nacimiento)) {
      setSnackbar({
        open: true,
        message: 'La fecha de ingreso no puede ser anterior a la fecha de nacimiento',
        severity: 'error'
      });
      return;
    }

    try {
      // Primero subir archivos nuevos si existen
      let uploadSuccess = true;
      if (newFiles.length > 0) {
        uploadSuccess = await uploadNewFiles();
      }

      if (!uploadSuccess) return;

      // Luego actualizar datos del paciente
      const response = await fetch(`${PACIENTES_URL}${currentPaciente.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(currentPaciente)
      });

      if (!response.ok) {
        throw new Error('Error al actualizar el paciente');
      }

      const updatedPaciente = await response.json();

      setSnackbar({
        open: true,
        message: `Paciente ${updatedPaciente.nombre} actualizado correctamente`,
        severity: 'success'
      });

      fetchData();
      setEditModalOpen(false);
    } catch (error) {
      console.error('Error updating paciente:', error);
      setSnackbar({
        open: true,
        message: 'Error al actualizar el paciente',
        severity: 'error'
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const updatedPaciente = {
      ...currentPaciente,
      [name]: value
    };

    // Si cambia la fecha de nacimiento, actualizar la edad automáticamente
    if (name === 'fecha_nacimiento') {
      updatedPaciente.edad = calcularEdad(value);
    }

    setCurrentPaciente(updatedPaciente);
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
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  const archivarPaciente = async () => {
    if (!currentPaciente) return;

    try {
      setUploading(true); // si estás usando uploading como en handleEditSubmit

      const response = await fetch(`${PACIENTES_URL}${currentPaciente.id}/archivar`, {
        method: 'PATCH', // solo actualizamos parcialmente
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ activo: false }),
      });

      if (!response.ok) {
        throw new Error('Error al archivar el paciente');
      }

      const updatedPaciente = await response.json();
      setSnackbar({
        open: true,
        message: `Paciente ${updatedPaciente.nombre} archivado correctamente`,
        severity: 'success',
      });

      // Actualizar estado local o recargar lista
      fetchData(); // si tienes función para refrescar lista de pacientes
      setEditModalOpen(false);
    } catch (error) {
      console.error('Error archivando paciente:', error);
      setSnackbar({
        open: true,
        message: 'Error al archivar el paciente',
        severity: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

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
                <TableCell sx={{ fontWeight: 'bold', width: '25%' }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '20%' }}>Fecha Ingreso</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Edad</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '25%' }}>Unidad Educativa</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((paciente) => (
                <TableRow key={paciente.id} hover>
                  <TableCell>{paciente.nombre}</TableCell>
                  <TableCell>
                    {new Date(paciente.fecha_ingreso + 'T00:00:00').toLocaleDateString('es-ES')}
                  </TableCell>
                  <TableCell>{paciente.edad}</TableCell>
                  <TableCell>{paciente.unidad_educativa}</TableCell>
                  <TableCell>
                    <Tooltip title="Editar">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditClick(paciente)}
                        sx={{ mr: 1 }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Eliminar">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteClick(paciente.id, paciente.nombre)}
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

      {/* Modal de Edición */}
      <Dialog
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>Editar Paciente</DialogTitle>
        <DialogContent dividers>
          {currentPaciente && (
            <form onSubmit={handleEditSubmit}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
                <TextField
                  label="Nombre"
                  name="nombre"
                  value={currentPaciente.nombre}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  required
                  error={!validarSoloLetras(currentPaciente.nombre) && currentPaciente.nombre !== ''}
                  helperText={!validarSoloLetras(currentPaciente.nombre) && currentPaciente.nombre !== '' ?
                    "Solo se permiten letras" : ""}
                />

                <TextField
                  label="Fecha de Nacimiento"
                  name="fecha_nacimiento"
                  type="date"
                  value={currentPaciente.fecha_nacimiento}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    max: new Date().toISOString().split('T')[0]
                  }}
                  required
                />

                <TextField
                  label="Edad"
                  name="edad"
                  type="number"
                  value={currentPaciente.edad}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  InputProps={{
                    readOnly: true
                  }}
                  required
                />

                <TextField
                  label="Escolaridad"
                  name="escolaridad"
                  value={currentPaciente.escolaridad}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  required
                />

                <TextField
                  label="Unidad Educativa"
                  name="unidad_educativa"
                  value={currentPaciente.unidad_educativa}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  required
                  error={!validarSoloLetras(currentPaciente.unidad_educativa) && currentPaciente.unidad_educativa !== ''}
                  helperText={!validarSoloLetras(currentPaciente.unidad_educativa) && currentPaciente.unidad_educativa !== '' ?
                    "Solo se permiten letras" : ""}
                />

                <TextField
                  label="Fecha de Ingreso"
                  name="fecha_ingreso"
                  type="date"
                  value={currentPaciente.fecha_ingreso}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    max: new Date().toISOString().split('T')[0]
                  }}
                  required
                />

                <TextField
                  label="Motivo de Ingreso"
                  name="motivo_ingreso"
                  value={currentPaciente.motivo_ingreso}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  multiline
                  rows={3}
                />

                {/* Sección de Antecedentes */}
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Antecedentes Médicos
                  </Typography>

                  {/* Lista de antecedentes existentes */}
                  {antecedentes.length > 0 && (
                    <List dense sx={{ mb: 2 }}>
                      {antecedentes.map((antecedente) => (
                        <ListItem key={antecedente.id}>
                          <ListItemText primary={antecedente.nombre} />
                          <ListItemSecondaryAction>
                            <IconButton
                              edge="end"
                              aria-label="delete"
                              onClick={() => deleteAntecedente(antecedente.id)}
                              disabled={uploading}
                            >
                              <Delete />
                            </IconButton>
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                    </List>
                  )}

                  {/* Subir nuevos archivos */}
                  <Box sx={{ mt: 2 }}>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                      id="upload-antecedentes"
                      disabled={uploading}
                    />
                    <label htmlFor="upload-antecedentes">
                      <Button
                        variant="contained"
                        component="span"
                        color="primary"
                        startIcon={<CloudUpload />}
                        sx={{ mb: 2 }}
                        disabled={uploading}
                      >
                        Agregar Archivos
                      </Button>
                    </label>

                    {/* Lista de nuevos archivos a subir */}
                    {newFiles.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        {newFiles.map((file, index) => (
                          <Box key={index} sx={{ mb: 1 }}>
                            <Chip
                              label={file.name}
                              onDelete={() => removeNewFile(index)}
                              deleteIcon={uploading ? <CircularProgress size={20} /> : <Delete />}
                              variant="outlined"
                              sx={{
                                width: '100%',
                                justifyContent: 'space-between',
                                mb: 0.5
                              }}
                            />
                            {uploadProgress[file.name] !== undefined && (
                              <LinearProgress
                                variant="determinate"
                                value={uploadProgress[file.name]}
                                sx={{ height: 6, borderRadius: 3 }}
                              />
                            )}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            </form>
          )}
        </DialogContent>
        <DialogActions sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            onClick={archivarPaciente}
            style={{backgroundColor: '#dfc221ff'}}
            variant='contained'
            disabled={uploading}
          >
            Archivar
          </Button>
          <Button
            onClick={() => setEditModalOpen(false)}
            color="error"
            variant='contained'
            disabled={uploading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleEditSubmit}
            color="primary"
            variant="contained"
            disabled={uploading}
          >
            {uploading ? (
              <>
                <CircularProgress size={24} sx={{ mr: 1 }} />
                Guardando...
              </>
            ) : 'Guardar Cambios'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo de confirmación para eliminar */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro que deseas eliminar al paciente {pacienteToDelete?.nombre}?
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
        autoHideDuration={6000}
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
    </>
  );
}