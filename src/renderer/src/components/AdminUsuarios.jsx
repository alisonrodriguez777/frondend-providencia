import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Toolbar,
  AppBar,
  Snackbar,
  Alert,
  CircularProgress,
  Chip,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Logout as LogoutIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  People as PeopleIcon,
  AdminPanelSettings as AdminIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon
} from '@mui/icons-material';

const AdminUsuarios = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState({
    id: null,
    nombre: '',
    username: '',
    password: '',
    confirmPassword: '',
    codigo: '',
    confirmCodigo: '',
    rol: 'usuario'
  });
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Obtener usuarios desde el endpoint
  const fetchUsuarios = async () => {
    setCargando(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/usuarios/');
      if (!response.ok) {
        throw new Error('Error al obtener usuarios');
      }
      const data = await response.json();
      setUsuarios(data);
    } catch (error) {
      mostrarSnackbar(error.message, 'error');
      console.error('Error fetching usuarios:', error);
    } finally {
      setCargando(false);
    }
  };

  // Obtener datos completos de un usuario
  const fetchUsuarioCompleto = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/usuarios/${id}`);
      if (!response.ok) {
        throw new Error('Error al obtener datos del usuario');
      }
      return await response.json();
    } catch (error) {
      mostrarSnackbar(error.message, 'error');
      console.error('Error fetching usuario:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const mostrarSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUsuarioActual({
      ...usuarioActual,
      [name]: value
    });
    
    // Limpiar error cuando se modifica el campo
    if (errores[name]) {
      setErrores({
        ...errores,
        [name]: null
      });
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    // Validaciones básicas para creación
    if (!modoEdicion) {
      if (!usuarioActual.nombre) nuevosErrores.nombre = 'Nombre es requerido';
      if (!usuarioActual.username) nuevosErrores.username = 'Username es requerido';
      if (!usuarioActual.password) nuevosErrores.password = 'Contraseña es requerida';
      if (!usuarioActual.codigo) nuevosErrores.codigo = 'Código es requerido';
    }

    // Validaciones para contraseña (si se está modificando)
    if (usuarioActual.password) {
      if (usuarioActual.password.length < 6) {
        nuevosErrores.password = 'La contraseña debe tener al menos 6 caracteres';
      }
      if (usuarioActual.password !== usuarioActual.confirmPassword) {
        nuevosErrores.confirmPassword = 'Las contraseñas no coinciden';
      }
    }

    // Validaciones para código (si se está modificando)
    if (usuarioActual.codigo) {
      if (isNaN(usuarioActual.codigo)) nuevosErrores.codigo = 'Código debe ser numérico';
      if (usuarioActual.codigo !== usuarioActual.confirmCodigo) {
        nuevosErrores.confirmCodigo = 'Los códigos no coinciden';
      }
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const resetFormulario = () => {
    setUsuarioActual({
      id: null,
      nombre: '',
      username: '',
      password: '',
      confirmPassword: '',
      codigo: '',
      confirmCodigo: '',
      rol: 'usuario'
    });
    setErrores({});
    setModoEdicion(false);
    setOpenModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validarFormulario()) return;

    setCargando(true);

    try {
      const url = modoEdicion 
        ? `http://127.0.0.1:8000/usuarios/${usuarioActual.id}`
        : 'http://127.0.0.1:8000/usuarios/';
      
      const method = modoEdicion ? 'PUT' : 'POST';
      
      // Enviar solo los campos necesarios
      const body = {
        nombre: usuarioActual.nombre,
        username: usuarioActual.username,
        rol: usuarioActual.rol
      };
      
      // Solo incluir password si se está modificando
      if (usuarioActual.password) {
        body.password = usuarioActual.password;
      }
      
      // Solo incluir código si se está modificando
      if (usuarioActual.codigo) {
        body.codigo = usuarioActual.codigo;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Error al ${modoEdicion ? 'actualizar' : 'crear'} usuario`);
      }

      const usuarioRespuesta = await response.json();
      
      if (modoEdicion) {
        setUsuarios(usuarios.map(u => u.id === usuarioActual.id ? usuarioRespuesta : u));
      } else {
        setUsuarios([...usuarios, usuarioRespuesta]);
      }

      mostrarSnackbar(`Usuario ${modoEdicion ? 'actualizado' : 'creado'} correctamente`);
      resetFormulario();
    } catch (error) {
      mostrarSnackbar(error.message, 'error');
      console.error(`Error ${modoEdicion ? 'actualizando' : 'creando'} usuario:`, error);
    } finally {
      setCargando(false);
    }
  };

  const handleEditarUsuario = async (usuario) => {
    setCargando(true);
    try {
      // Obtener datos completos del usuario
      const usuarioCompleto = await fetchUsuarioCompleto(usuario.id);
      if (usuarioCompleto) {
        setUsuarioActual({
          id: usuarioCompleto.id,
          nombre: usuarioCompleto.nombre,
          username: usuarioCompleto.username,
          password: '',
          confirmPassword: '',
          codigo: '',
          confirmCodigo: '',
          rol: usuarioCompleto.rol
        });
        setModoEdicion(true);
        setOpenModal(true);
      }
    } catch (error) {
      mostrarSnackbar(error.message, 'error');
    } finally {
      setCargando(false);
    }
  };

  const handleNuevoUsuario = () => {
    resetFormulario();
    setOpenModal(true);
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    navigate('/');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* AppBar con título y botón de cerrar sesión */}
      <AppBar position="static" color="primary" elevation={1}>
        <Toolbar>
          <PeopleIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Panel de Administración - Gestión de Usuarios
          </Typography>
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleCerrarSesion}
          >
            Cerrar Sesión
          </Button>
        </Toolbar>
      </AppBar>

      {/* Contenido principal */}
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flex: 1 }}>
        {/* Snackbar para notificaciones */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
            iconMapping={{
              success: <CheckCircleIcon fontSize="inherit" />,
              error: <ErrorIcon fontSize="inherit" />
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Toolbar con botones */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleNuevoUsuario}
            disabled={cargando}
          >
            Nuevo Usuario
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchUsuarios}
            disabled={cargando}
          >
            Actualizar
          </Button>
        </Box>

        {/* Tabla de usuarios */}
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom component="div">
            <PeopleIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
            Listado de Usuarios
          </Typography>
          
          {cargando ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Username</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell align="right">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {usuarios.length > 0 ? (
                    usuarios.map((usuario) => (
                      <TableRow key={usuario.id}>
                        <TableCell>{usuario.nombre}</TableCell>
                        <TableCell>{usuario.username}</TableCell>
                        <TableCell>
                          <Chip
                            label={usuario.rol}
                            color={usuario.rol === 'Administrador' ? 'primary' : 'default'}
                            icon={usuario.rol === 'Administrador' ? <AdminIcon /> : <PersonIcon />}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            color="primary"
                            onClick={() => handleEditarUsuario(usuario)}
                            title="Editar usuario"
                            disabled={cargando}
                          >
                            <EditIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        No hay usuarios registrados
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Container>

      {/* Modal de formulario */}
      <Dialog open={openModal} onClose={resetFormulario} maxWidth="sm" fullWidth>
        <DialogTitle>
          {modoEdicion ? (
            <>
              <EditIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              Editar Usuario
            </>
          ) : (
            <>
              <AddIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              Nuevo Usuario
            </>
          )}
        </DialogTitle>
        <DialogContent dividers>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  margin="normal"
                  label="Nombre Completo"
                  name="nombre"
                  value={usuarioActual.nombre}
                  onChange={handleChange}
                  error={Boolean(errores.nombre)}
                  helperText={errores.nombre}
                  disabled={cargando}
                  required={!modoEdicion}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  margin="normal"
                  label="Username"
                  name="username"
                  value={usuarioActual.username}
                  onChange={handleChange}
                  error={Boolean(errores.username)}
                  helperText={errores.username}
                  disabled={cargando}
                  required={!modoEdicion}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  margin="normal"
                  type="password"
                  label={modoEdicion ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                  name="password"
                  value={usuarioActual.password}
                  onChange={handleChange}
                  error={Boolean(errores.password)}
                  helperText={errores.password}
                  disabled={cargando}
                  required={!modoEdicion}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  margin="normal"
                  type="password"
                  label="Confirmar Contraseña"
                  name="confirmPassword"
                  value={usuarioActual.confirmPassword}
                  onChange={handleChange}
                  error={Boolean(errores.confirmPassword)}
                  helperText={errores.confirmPassword}
                  disabled={cargando || !usuarioActual.password}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  margin="normal"
                  type="number"
                  label={modoEdicion ? 'Nuevo Código (opcional)' : 'Código'}
                  name="codigo"
                  value={usuarioActual.codigo}
                  onChange={handleChange}
                  error={Boolean(errores.codigo)}
                  helperText={errores.codigo}
                  disabled={cargando}
                  required={!modoEdicion}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  margin="normal"
                  type="number"
                  label="Confirmar Código"
                  name="confirmCodigo"
                  value={usuarioActual.confirmCodigo}
                  onChange={handleChange}
                  error={Boolean(errores.confirmCodigo)}
                  helperText={errores.confirmCodigo}
                  disabled={cargando || !usuarioActual.codigo}
                />
              </Grid>
              
              <Grid item xs={12}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Rol</InputLabel>
                  <Select
                    name="rol"
                    value={usuarioActual.rol}
                    onChange={handleChange}
                    label="Rol"
                    disabled={cargando}
                  >
                    <MenuItem value="usuario">Usuario</MenuItem>
                    <MenuItem value="Administrador">Administrador</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={resetFormulario}
            startIcon={<CancelIcon />}
            disabled={cargando}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            startIcon={cargando ? <CircularProgress size={20} /> : <SaveIcon />}
            variant="contained"
            disabled={cargando}
          >
            {modoEdicion ? 'Actualizar' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminUsuarios;