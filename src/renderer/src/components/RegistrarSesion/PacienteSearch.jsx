import React from 'react';
import {
  Autocomplete,
  TextField,
  Button,
  Grid,
  Alert
} from '@mui/material';

const PacienteSearch = ({
  busqueda,
  pacientesEncontrados,
  cargando,
  error,
  pacienteSeleccionado,
  pacienteTemporal,
  handleInputChange,
  handleSelectPaciente,
  handleConfirmarSeleccion
}) => {
  return (
    <Grid container spacing={2} alignItems="center">
      <Grid item xs={12} sm={4}>
        <Autocomplete
          freeSolo
          id="buscar-paciente-autocomplete"
          disableClearable
          options={pacientesEncontrados}
          getOptionLabel={(option) => typeof option === 'string' ? option : option.nombre}
          inputValue={busqueda}
          onInputChange={handleInputChange}
          onChange={handleSelectPaciente}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Buscar paciente"
              variant="outlined"
              sx={{ backgroundColor: 'white' }}
              InputProps={{
                ...params.InputProps,
                type: 'search',
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props} key={option.id}>
              {option.nombre} (Edad: {option.edad}, Escolaridad: {option.escolaridad})
            </li>
          )}
          loading={cargando}
          loadingText="Buscando pacientes..."
          noOptionsText={busqueda ? "No se encontraron pacientes" : "Escribe para buscar pacientes"}
        />
        
        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
      </Grid>

      <Grid item xs={12} sm={2}>
        <Button
          variant="contained"
          color={pacienteTemporal ? "primary" : "inherit"}
          onClick={handleConfirmarSeleccion}
          fullWidth
          sx={{ height: '100%' }}
          disabled={!pacienteTemporal}
        >
          {pacienteSeleccionado ? "Cambiar" : "Seleccionar"}
        </Button>
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          label="Paciente seleccionado"
          variant="outlined"
          fullWidth
          value={pacienteSeleccionado ? `${pacienteSeleccionado.nombre} (${pacienteSeleccionado.edad} años)` : ''}
          InputProps={{ readOnly: true }}
          sx={{ backgroundColor: 'white' }}
        />
      </Grid>
    </Grid>
  );
};

export default PacienteSearch;