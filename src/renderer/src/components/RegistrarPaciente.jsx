import React, { useState, useEffect } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import {
  TextField, Button, Grid, MenuItem, Typography, Box,
  FormControlLabel, Checkbox, LinearProgress, Chip,
  List, ListItem, ListItemAvatar, ListItemText,
  IconButton, CircularProgress
} from '@mui/material';
import { CloudUpload, Delete, CheckCircle } from '@mui/icons-material';
import Navbar from './Navbar';

const grados = ['1ro', '2do', '3ro', '4to', '5to', '6to'];
const niveles = ['Primaria', 'Secundaria'];
const PACIENTES_URL = 'http://127.0.0.1:8000/pacientes';
const ANTECEDENTES_URL = 'http://127.0.0.1:8000/antecedentes';

const FormularioPaciente = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    fechaNacimiento: '',
    edad: '',
    grado: '',
    nivel: '',
    unidadEducativa: '',
    fechaIngreso: '',
    motivoIngreso: ''
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [errors, setErrors] = useState({});
  const [estudia, setEstudia] = useState(false);
  const [tieneAntecedentes, setTieneAntecedentes] = useState(false);
  const [archivosAntecedentes, setArchivosAntecedentes] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [pacienteId, setPacienteId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Función para validar que una fecha no sea futura
  const validateDateNotFuture = (dateString) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inputDate = new Date(dateString);
    return inputDate <= today;
  };

  // Función para validar que solo contiene letras y espacios
  const validateLettersOnly = (value) => {
    return /^[A-Za-záéíóúñÁÉÍÓÚÑ\s]+$/.test(value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Validación para campos que solo deben contener letras
    if (name === 'nombre' || name === 'unidadEducativa') {
      if (value && !validateLettersOnly(value)) {
        setErrors({
          ...errors,
          [name]: 'Este campo solo puede contener letras'
        });
        return;
      }
    }

    setFormData({
      ...formData,
      [name]: value
    });

    setErrors({
      ...errors,
      [name]: ''
    });
  };

  const validate = () => {
    const newErrors = {};
    const today = new Date().toISOString().split('T')[0];

    // Validación de campos obligatorios
    Object.keys(formData).forEach((key) => {
      if (!formData[key] && key !== 'grado' && key !== 'nivel' && key !== 'unidadEducativa') {
        newErrors[key] = 'Este campo es obligatorio';
      }
    });

    // Validación de campos escolares si estudia
    if (estudia) {
      if (!formData.grado) newErrors.grado = 'Este campo es obligatorio';
      if (!formData.nivel) newErrors.nivel = 'Este campo es obligatorio';
      if (!formData.unidadEducativa) newErrors.unidadEducativa = 'Este campo es obligatorio';
    }

    // Validación de fecha de nacimiento no futura
    if (formData.fechaNacimiento && !validateDateNotFuture(formData.fechaNacimiento)) {
      newErrors.fechaNacimiento = 'La fecha de nacimiento no puede ser futura';
    }

    // Validación de fecha de ingreso no futura
    if (formData.fechaIngreso && !validateDateNotFuture(formData.fechaIngreso)) {
      newErrors.fechaIngreso = 'La fecha de ingreso no puede ser futura';
    }

    // Validación adicional: fecha de ingreso no puede ser anterior a fecha de nacimiento
    if (formData.fechaNacimiento && formData.fechaIngreso &&
      new Date(formData.fechaIngreso) < new Date(formData.fechaNacimiento)) {
      newErrors.fechaIngreso = 'La fecha de ingreso no puede ser anterior a la fecha de nacimiento';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  // En tu archivo FormularioPaciente.jsx

  const uploadAntecedentes = async (pacienteId) => {
    setUploading(true);
    setUploadComplete(false);
    const uploadResults = [];

    try {
      for (const [index, file] of archivosAntecedentes.entries()) {
        const formData = new FormData();
        formData.append('archivo', file);
        // 👇 CAMBIO CLAVE 1: Añadir el ID del paciente al FormData
        // El nombre 'id_paciente' debe coincidir con el esperado en FastAPI: id_paciente = Form(...)
        formData.append('id_paciente', pacienteId);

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

          // 👇 CAMBIO CLAVE 2: Usar la URL base sin parámetros de consulta
          xhr.open('POST', `${ANTECEDENTES_URL}/`, true);

          xhr.onload = () => {
            // El código 201 (Created) también es un éxito
            if (xhr.status === 200 || xhr.status === 201) {
              uploadResults.push({ name: file.name, success: true });
              resolve();
            } else {
              uploadResults.push({ name: file.name, success: false });
              // Usamos xhr.responseText para obtener el detalle del error desde FastAPI
              reject(new Error(`Error al subir ${file.name}: ${xhr.responseText}`));
            }
          };
          xhr.onerror = () => {
            uploadResults.push({ name: file.name, success: false });
            reject(new Error('Error de conexión. Revisa si el servidor está activo y la configuración de CORS.'));
          };
          xhr.send(formData); // formData ahora contiene el archivo Y el id_paciente
        });
      }

      return true;
    } catch (error) {
      console.error('Error al subir antecedentes:', error);
      // ... (el resto de tu manejo de errores) ...
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const escolaridad = estudia ? `${formData.grado} de ${formData.nivel}` : 'No estudia';

    const datosPaciente = {
      nombre: formData.nombre,
      fecha_nacimiento: formData.fechaNacimiento,
      edad: formData.edad,
      escolaridad: escolaridad,
      unidad_educativa: estudia ? formData.unidadEducativa : 'No aplica',
      fecha_ingreso: formData.fechaIngreso,
      motivo_ingreso: formData.motivoIngreso
    };

    if (validate()) {
      try {
        // Registrar paciente primero
        const response = await fetch(PACIENTES_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(datosPaciente),
        });

        if (!response.ok) {
          throw new Error('Error al enviar los datos del paciente');
        }

        const data = await response.json();
        setPacienteId(data.id);

        // Subir antecedentes si existen
        let uploadSuccess = true;
        if (tieneAntecedentes && archivosAntecedentes.length > 0) {
          uploadSuccess = await uploadAntecedentes(data.id);
        }

        if (uploadSuccess) {
          setSnackbar({
            open: true,
            message: 'Paciente registrado y archivos subidos correctamente',
            severity: 'success'
          });
          resetForm();
        }
      } catch (error) {
        console.error('Error al enviar datos:', error);
        setSnackbar({
          open: true,
          message: 'Ocurrió un error al registrar el paciente',
          severity: 'error'
        });
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      fechaNacimiento: '',
      edad: '',
      grado: '',
      nivel: '',
      unidadEducativa: '',
      fechaIngreso: '',
      motivoIngreso: ''
    });
    setEstudia(false);
    setTieneAntecedentes(false);
    setArchivosAntecedentes([]);
    setUploadProgress({});
    setUploadComplete(false);
  };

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

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setArchivosAntecedentes(prev => [...prev, ...newFiles]);
    setUploadComplete(false);
  };

  const removeFile = (index) => {
    const newFiles = [...archivosAntecedentes];
    newFiles.splice(index, 1);
    setArchivosAntecedentes(newFiles);

    // Eliminar también el progreso de ese archivo si existe
    const fileName = archivosAntecedentes[index].name;
    setUploadProgress(prev => {
      const newProgress = { ...prev };
      delete newProgress[fileName];
      return newProgress;
    });
  };

  useEffect(() => {
    if (formData.fechaNacimiento) {
      const edadCalculada = calcularEdad(formData.fechaNacimiento);
      setFormData(prev => ({
        ...prev,
        edad: edadCalculada
      }));
    }
  }, [formData.fechaNacimiento]);

  return (
    <>
      <div>
        <Navbar />
        <Box
          maxWidth="1400px"
          mx="auto"
          px={4}
          p={2}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          border={4}
          borderRadius={10}
          borderColor="grey.500"
        >
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  color=''
                  label="Nombre completo"
                  name="nombre"
                  fullWidth
                  value={formData.nombre}
                  onChange={handleChange}
                  error={!!errors.nombre}
                  helperText={errors.nombre}
                  InputLabelProps={{ style: { color: '#bfc9ca ' } }}
                  InputProps={{
                    style: {
                      color: '#fff',
                      backgroundColor: '#34495e',
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Fecha de nacimiento"
                  name="fechaNacimiento"
                  type="date"
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                    style: { color: '#bfc9ca' }
                  }}
                  InputProps={{
                    style: {
                      color: '#fff',
                      backgroundColor: '#34495e',
                    },
                    inputProps: {
                      max: new Date().toISOString().split('T')[0]
                    }
                  }}
                  value={formData.fechaNacimiento}
                  onChange={handleChange}
                  error={!!errors.fechaNacimiento}
                  helperText={errors.fechaNacimiento}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Edad"
                  name="edad"
                  type="number"
                  fullWidth
                  value={formData.edad}
                  onChange={handleChange}
                  error={!!errors.edad}
                  helperText={errors.edad}
                  InputLabelProps={{ style: { color: '#bfc9ca ' } }}
                  InputProps={{
                    style: {
                      color: '#fff',
                      backgroundColor: '#34495e',
                    },
                    readOnly: true
                  }}
                />
              </Grid>

              {/* Sección de escolaridad */}
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={estudia}
                      onChange={(e) => setEstudia(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="¿El paciente estudia actualmente?"
                  sx={{ color: '#bfc9ca' }}
                />
              </Grid>

              {estudia && (
                <>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      label="Grado"
                      name="grado"
                      select
                      fullWidth
                      value={formData.grado}
                      onChange={handleChange}
                      error={!!errors.grado}
                      helperText={errors.grado}
                      InputLabelProps={{ style: { color: '#bfc9ca' } }}
                      InputProps={{
                        style: {
                          color: '#fff',
                          backgroundColor: '#34495e',
                        }
                      }}
                    >
                      {grados.map((g) => (
                        <MenuItem key={g} value={g}>
                          {g}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      label="Nivel"
                      name="nivel"
                      select
                      fullWidth
                      value={formData.nivel}
                      onChange={handleChange}
                      error={!!errors.nivel}
                      helperText={errors.nivel}
                      InputLabelProps={{ style: { color: '#bfc9ca ' } }}
                      InputProps={{
                        style: {
                          color: '#fff',
                          backgroundColor: '#34495e',
                        }
                      }}
                    >
                      {niveles.map((n) => (
                        <MenuItem key={n} value={n}>
                          {n}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      label="Unidad Educativa"
                      name="unidadEducativa"
                      fullWidth
                      value={formData.unidadEducativa}
                      onChange={handleChange}
                      error={!!errors.unidadEducativa}
                      helperText={errors.unidadEducativa}
                      InputLabelProps={{ style: { color: '#bfc9ca ' } }}
                      InputProps={{
                        style: {
                          color: '#fff',
                          backgroundColor: '#34495e'
                        }
                      }}
                    />
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <TextField
                  label="Fecha de ingreso"
                  name="fechaIngreso"
                  type="date"
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                    style: { color: '#bfc9ca ' }
                  }}
                  InputProps={{
                    style: {
                      color: '#fff',
                      backgroundColor: '#34495e',
                    },
                    inputProps: {
                      max: new Date().toISOString().split('T')[0]
                    }
                  }}
                  value={formData.fechaIngreso}
                  onChange={handleChange}
                  error={!!errors.fechaIngreso}
                  helperText={errors.fechaIngreso}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Motivo de ingreso"
                  name="motivoIngreso"
                  fullWidth
                  multiline
                  rows={2}
                  value={formData.motivoIngreso}
                  onChange={handleChange}
                  error={!!errors.motivoIngreso}
                  helperText={errors.motivoIngreso}
                  InputLabelProps={{ style: { color: '#bfc9ca ' } }}
                  InputProps={{
                    style: {
                      color: '#fff',
                      backgroundColor: '#34495e',
                    }
                  }}
                />
              </Grid>

              {/* Sección de antecedentes */}
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={tieneAntecedentes}
                      onChange={(e) => setTieneAntecedentes(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="¿El paciente tiene antecedentes médicos relevantes?"
                  sx={{ color: '#bfc9ca' }}
                />
              </Grid>

              {tieneAntecedentes && (
                <Grid item xs={12}>
                  <Box sx={{
                    p: 2,
                    backgroundColor: '#2c3e50',
                    borderRadius: 1,
                    border: '1px solid #3d566e'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CloudUpload sx={{ mr: 1, color: '#bfc9ca' }} />
                      <Typography variant="subtitle1" sx={{ color: '#bfc9ca' }}>
                        Subir archivos de antecedentes
                      </Typography>
                    </Box>

                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                      id="upload-antecedentes"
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
                        Seleccionar Archivos
                      </Button>
                    </label>

                    {archivosAntecedentes.length > 0 && (
                      <List dense sx={{
                        width: '100%',
                        maxHeight: 200,
                        overflow: 'auto',
                        backgroundColor: '#34495e',
                        borderRadius: 1,
                        p: 1
                      }}>
                        {archivosAntecedentes.map((file, index) => (
                          <ListItem
                            key={index}
                            secondaryAction={
                              <IconButton
                                edge="end"
                                aria-label="delete"
                                onClick={() => removeFile(index)}
                                disabled={uploading}
                                sx={{ color: '#bfc9ca' }}
                              >
                                <Delete />
                              </IconButton>
                            }
                            sx={{
                              borderBottom: '1px solid #3d566e',
                              '&:last-child': { borderBottom: 'none' }
                            }}
                          >
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  {uploadProgress[file.name] === 100 ? (
                                    <CheckCircle color="success" sx={{ mr: 1 }} />
                                  ) : uploading ? (
                                    <CircularProgress size={20} sx={{ mr: 1 }} />
                                  ) : (
                                    <CloudUpload sx={{ mr: 1, color: '#bfc9ca' }} />
                                  )}
                                  <Typography sx={{ color: '#bfc9ca' }}>
                                    {file.name}
                                  </Typography>
                                </Box>
                              }
                              secondary={
                                uploadProgress[file.name] !== undefined && (
                                  <Box sx={{ mt: 1 }}>
                                    <LinearProgress
                                      variant="determinate"
                                      value={uploadProgress[file.name] || 0}
                                      sx={{
                                        height: 6,
                                        borderRadius: 3,
                                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                        '& .MuiLinearProgress-bar': {
                                          borderRadius: 3
                                        }
                                      }}
                                    />
                                    <Typography variant="caption" sx={{
                                      display: 'block',
                                      textAlign: 'right',
                                      color: '#bfc9ca',
                                      mt: 0.5
                                    }}>
                                      {uploadProgress[file.name]}% completado
                                    </Typography>
                                  </Box>
                                )
                              }
                            />
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </Box>
                </Grid>
              )}

              <Grid item xs={12}>
                <Button
                  variant="contained"
                  type="submit"
                  color="success"
                  fullWidth
                  size="large"
                  disabled={isSubmitting || uploading}
                  startIcon={isSubmitting ? <CircularProgress size={24} /> : null}
                  sx={{
                    height: 48,
                    fontWeight: 'bold',
                    fontSize: '1rem'
                  }}
                >
                  {isSubmitting ? 'Registrando...' : 'Registrar Paciente'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </div>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default FormularioPaciente;