import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  Paper,
  Avatar,
  useTheme,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Note as NoteIcon,
  Notes as NotesIcon,
  PictureAsPdf,
  Image,
  InsertDriveFile,
  GetApp,
  Visibility
} from '@mui/icons-material';

const VerSesion = ({ open, onClose, sesion }) => {
  const theme = useTheme();
  const [antecedentes, setAntecedentes] = useState([]);
  const [loadingAntecedentes, setLoadingAntecedentes] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewType, setPreviewType] = useState(null);

  useEffect(() => {
    if (open && sesion?.paciente?.id) {
      fetchAntecedentes();
    }
  }, [open, sesion]);

  const fetchAntecedentes = async () => {
    try {
      setLoadingAntecedentes(true);
      const response = await fetch(`http://127.0.0.1:8000/antecedentes/paciente/${sesion.paciente.id}`);
      if (!response.ok) throw new Error('Error al cargar antecedentes');
      const data = await response.json();
      setAntecedentes(data);
    } catch (error) {
      console.error('Error fetching antecedentes:', error);
    } finally {
      setLoadingAntecedentes(false);
    }
  };

  const handlePreview = async (antecedente) => {
    try {
      // Descargar el archivo directamente desde el servidor
      const response = await fetch(`http://127.0.0.1:8000/antecedentes/${antecedente.id}/descargar`);
      if (!response.ok) throw new Error('Error al obtener el archivo');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setPreviewType(antecedente.tipo_mime);
      setPreviewUrl(url);
    } catch (error) {
      console.error('Error al previsualizar el archivo:', error);
      setSnackbar({
        open: true,
        message: 'Error al previsualizar el archivo',
        severity: 'error'
      });
    }
  };

  const handleDownload = async (antecedente) => {
    try {
      // Descargar el archivo directamente desde el servidor
      const response = await fetch(`http://127.0.0.1:8000/antecedentes/${antecedente.id}/descargar`);
      if (!response.ok) throw new Error('Error al descargar el archivo');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = antecedente.nombre;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Liberar memoria
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error('Error al descargar el archivo:', error);
      setSnackbar({
        open: true,
        message: 'Error al descargar el archivo',
        severity: 'error'
      });
    }
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.includes('pdf')) return <PictureAsPdf color="error" />;
    if (mimeType.includes('image')) return <Image color="primary" />;
    return <InsertDriveFile color="action" />;
  };

  const renderPreview = () => {
    if (!previewUrl) return null;

    if (previewType.includes('pdf')) {
      return (
        <Box sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          zIndex: theme.zIndex.modal + 1,
          display: 'flex',
          flexDirection: 'column',
          p: 2
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                URL.revokeObjectURL(previewUrl);
                setPreviewUrl(null);
              }}
            >
              Cerrar
            </Button>
          </Box>
          <embed
            src={previewUrl}
            type="application/pdf"
            width="100%"
            height="100%"
          />
        </Box>
      );
    }

    if (previewType.includes('image')) {
      return (
        <Box sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          zIndex: theme.zIndex.modal + 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 2
        }}>
          <Box sx={{ maxWidth: '90%', maxHeight: '90%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
              <Button
                variant="contained"
                color="secondary"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
              >
                Cerrar
              </Button>
            </Box>
            <img
              src={previewUrl}
              alt="Preview"
              style={{ maxWidth: '100%', maxHeight: '80vh' }}
            />
          </Box>
        </Box>
      );
    }

    return (
      <Box sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.8)',
        zIndex: theme.zIndex.modal + 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2
      }}>
        <Box sx={{
          backgroundColor: 'white',
          p: 3,
          borderRadius: 2,
          maxWidth: '80%',
          maxHeight: '80%',
          overflow: 'auto'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                URL.revokeObjectURL(previewUrl);
                setPreviewUrl(null);
              }}
            >
              Cerrar
            </Button>
          </Box>
          <Typography variant="h6" gutterBottom>
            No se puede previsualizar este tipo de archivo
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<GetApp />}
            onClick={() => {
              const link = document.createElement('a');
              link.href = previewUrl;
              link.download = `antecedente_${new Date().getTime()}`;
              link.click();
              setTimeout(() => URL.revokeObjectURL(previewUrl), 100);
              setPreviewUrl(null);
            }}
          >
            Descargar Archivo
          </Button>
        </Box>
      </Box>
    );
  };

  if (!sesion) return null;

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: '80vh',
            borderRadius: 4
          }
        }}
      >
        <DialogTitle sx={{
          backgroundColor: theme.palette.secondary.main,
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <PersonIcon fontSize="large" />
          <Typography variant="h5">Detalles de la Sesión</Typography>
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', height: '100%' }}>
          {/* Sección izquierda - Datos del paciente */}
          <Box sx={{
            width: '30%',
            p: 2,
            borderRight: `1px solid ${theme.palette.divider}`,
            overflowY: 'auto',
            flexDirection: 'column'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar sx={{
                bgcolor: theme.palette.secondary.main,
                width: 56,
                height: 56,
                mr: 2
              }}>
                <PersonIcon fontSize="large" />
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  {sesion.paciente?.nombre || 'Nombre no disponible'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Edad: {sesion.paciente?.edad || 'N/A'}
                </Typography>
              </Box>
            </Box>

            <Card variant="outlined" sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <SchoolIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
                  <Typography variant="subtitle">Unidad Educativa</Typography>
                </Box>
                <Typography>
                  {sesion.paciente?.unidad_educativa || 'No especificada'}
                </Typography>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <NoteIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
                  <Typography variant="subtitle1">Motivo de Ingreso</Typography>
                </Box>
                <Typography>
                  {sesion.paciente?.motivo_ingreso || 'No especificado'}
                </Typography>
              </CardContent>
            </Card>

            {/* Sección de Antecedentes Médicos */}
            <Card variant="outlined" sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0 // Importante para que el scroll funcione correctamente
            }}>
              <CardContent sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
                paddingBottom: 0
              }}>
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mb: 2,
                  flexShrink: 0
                }}>
                  <NoteIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
                  <Typography variant="subtitle1">Antecedentes Médicos</Typography>
                </Box>

                {loadingAntecedentes ? (
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flex: 1
                  }}>
                    <CircularProgress />
                  </Box>
                ) : antecedentes.length === 0 ? (
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flex: 1
                  }}>
                    <Typography variant="body2" color="text.secondary">
                      No hay antecedentes médicos registrados
                    </Typography>
                  </Box>
                ) : (
                  <List dense sx={{
                    flex: 1,
                    overflowY: 'auto',
                    py: 0,
                    '&::-webkit-scrollbar': {
                      width: '6px',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      backgroundColor: theme.palette.action.disabled,
                      borderRadius: '3px',
                    },
                    '&::-webkit-scrollbar-thumb:hover': {
                      backgroundColor: theme.palette.action.disabledBackground,
                    }
                  }}>
                    {antecedentes.map((antecedente, index) => (
                      <ListItem
                        key={index}
                        secondaryAction={
                          <Box>
                            <Tooltip title="Previsualizar">
                              <IconButton
                                edge="end"
                                onClick={() => handlePreview(antecedente)}
                                size="small"
                                sx={{ mr: 1 }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Descargar">
                              <IconButton
                                edge="end"
                                onClick={() => handleDownload(antecedente)}
                                size="small"
                              >
                                <GetApp fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        }
                        sx={{
                          borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
                          '&:last-child': {
                            borderBottom: 'none'
                          }
                        }}
                      >
                        <ListItemAvatar>
                          {getFileIcon(antecedente.tipo_mime)}
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography
                              variant="body2"
                              sx={{
                                wordBreak: 'break-word',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                              }}
                            >
                              {antecedente.nombre}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {antecedente.tipo_mime}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Box>

          {/* Sección central - Detalles de la sesión */}
          <Box sx={{
            width: '40%',
            p: 3,
            borderRight: `1px solid ${theme.palette.divider}`,
            overflowY: 'auto'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <CalendarIcon sx={{ color: theme.palette.secondary.main, mr: 1, fontSize: 32 }} />
              <Typography variant="h6">
                {new Date(sesion.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Typography>
            </Box>

            <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <NotesIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
                Detalle de la Sesión
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography whiteSpace="pre-wrap">
                {sesion.detalle || 'No hay detalles registrados'}
              </Typography>
            </Paper>
            <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1
              }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                  <NotesIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
                  Diagnóstico
                </Typography>
                <Box>
                  <Tooltip title="Copiar diagnóstico">
                    <IconButton size="small" onClick={() => {
                      navigator.clipboard.writeText(sesion.diagnostico);
                      setSnackbar({
                        open: true,
                        message: 'Diagnóstico copiado al portapapeles',
                        severity: 'success'
                      });
                    }}>
                      <NotesIcon/>
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              <Divider sx={{ my: 1 }} />
              {sesion.diagnostico ? (
                <Box sx={{
                  backgroundColor: theme.palette.background.paper,
                  p: 2,
                  borderRadius: 1,
                  maxHeight: '300px',
                  overflowY: 'auto',
                  '&::-webkit-scrollbar': {
                    width: '6px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: theme.palette.action.disabled,
                    borderRadius: '3px',
                  }
                }}>
                  <ReactMarkdown>{sesion.diagnostico}</ReactMarkdown>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay diagnóstico registrado para esta sesión
                </Typography>
              )}
            </Paper>
          </Box>

          {/* Sección derecha - Notas de la sesión */}
          <Box sx={{
            width: '30%',
            p: 3,
            overflowY: 'auto'
          }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <NotesIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
              Notas de la Sesión
            </Typography>
            <Divider sx={{ my: 2 }} />

            {sesion.notas && sesion.notas.length > 0 ? (
              sesion.notas.map((nota, index) => (
                <Card key={index} sx={{ mb: 3, boxShadow: 18 }}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Nota #{index + 1}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {nota.detalle}
                    </Typography>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Typography variant="body1" color="text.secondary">
                No hay notas registradas para esta sesión
              </Typography>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={onClose}
            variant="contained"
            color="primary"
            sx={{ borderRadius: 2 }}
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview de archivos */}
      {renderPreview()}
    </>
  );
};

export default VerSesion;