import React, { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Checkbox,
  ListItemText,
  Snackbar,
  Alert,
  List,
  ListItem,
  ListItemText as MuiListItemText,
  Divider
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import '../styles/Dataset.css'
import Navbar from './Navbar'

export default function Dataset() {
  const [texto, setTexto] = useState('')
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState([])
  const [loading, setLoading] = useState(false)
  const [sugerencias, setSugerencias] = useState([])

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  })

  const etiquetas = [
    { ui: 'Depresión', value: 'depresion' },
    { ui: 'Baja autoestima', value: 'baja_autoestima' },
    { ui: 'Mala conducta', value: 'mala_conducta' }
  ]

  const handleCloseSnackbar = (_, reason) => {
    if (reason === 'clickaway') return
    setSnackbar((prev) => ({ ...prev, open: false }))
  }

  useEffect(() => {
    const fetchSugerencias = async () => {
      if (texto.trim().length < 3) {
        setSugerencias([])
        return
      }
      try {
        const res = await fetch(
          `http://127.0.0.1:8000/dataset/search?query=${encodeURIComponent(texto)}`
        )
        const data = await res.json()
        setSugerencias(data.results || [])
      } catch (err) {
        console.error('Error buscando sugerencias:', err)
      }
    }

    const timer = setTimeout(fetchSugerencias, 500)
    return () => clearTimeout(timer)
  }, [texto])

  const handleSubmit = async () => {
    if (!texto.trim() || etiquetasSeleccionadas.length === 0) {
      setSnackbar({
        open: true,
        message: 'Por favor ingrese un texto y seleccione al menos una etiqueta.',
        severity: 'warning'
      })
      return
    }

    setLoading(true)
    try {
      const res = await fetch('http://127.0.0.1:8000/dataset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texto_transcrito: texto,
          etiqueta: etiquetasSeleccionadas
        })
      })

      if (!res.ok) throw new Error('Error al enviar al backend')

      setSnackbar({
        open: true,
        message: 'Enviado correctamente',
        severity: 'success'
      })

      setTexto('')
      setEtiquetasSeleccionadas([])
      setSugerencias([])
    } catch (err) {
      setSnackbar({
        open: true,
        message: 'No se pudo enviar: ' + err.message,
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="dataset-container">
        <Card className="dataset-card">
          <CardHeader
            title={
              <Typography variant="h5" className="dataset-title">
                Nueva muestra para el dataset
              </Typography>
            }
          />
          <CardContent>
            <TextField
              label="Texto transcrito"
              placeholder="Escribe aquí el texto..."
              multiline
              minRows={3}
              fullWidth
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              margin="normal"
            />

            {/* Mostrar sugerencias si existen */}
            {sugerencias.length > 0 && (
              <Card sx={{ mt: 2, backgroundColor: '#f8f8f8' }}>
                <Typography variant="subtitle1" sx={{ p: 1 }}>
                  Posibles duplicados:
                </Typography>
                <Divider />
                <List sx={{ maxHeight: 180, overflowY: 'auto' }}>
                  {sugerencias.map((sug) => (
                    <ListItem key={sug.id}>
                      <MuiListItemText
                        primary={sug.texto_transcripcion}
                        secondary={`Etiqueta(s): ${sug.etiqueta}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Card>
            )}

            <TextField
              select
              label="Selecciona etiquetas"
              fullWidth
              SelectProps={{
                multiple: true,
                renderValue: (selected) =>
                  etiquetas
                    .filter((opt) => selected.includes(opt.value))
                    .map((opt) => opt.ui)
                    .join(', ')
              }}
              value={etiquetasSeleccionadas}
              onChange={(e) => setEtiquetasSeleccionadas(e.target.value)}
              margin="normal"
            >
              {etiquetas.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  <Checkbox checked={etiquetasSeleccionadas.includes(opt.value)} />
                  <ListItemText primary={opt.ui} />
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="contained"
              fullWidth
              color="success"
              sx={{ mt: 3 }}
              endIcon={!loading && <SendIcon />}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Enviar'}
            </Button>
          </CardContent>
        </Card>
      </div>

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
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  )
}
