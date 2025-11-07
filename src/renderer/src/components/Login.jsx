import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoSalud from "../assets/LogoSalud.png";
import LogoProvidencia from "../assets/logo_providencia.png";
import '../styles/Login.css';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from '@mui/material';
import { styled } from '@mui/system';

const StyledCard = styled(Card)(({ theme }) => ({
  background: 'white',
  color: '#228',
  maxWidth: 400,
  margin: 'auto',
  borderRadius: '15px',
  padding: theme.spacing(4),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
}));

const StyledLogoContainer = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  display: 'flex',
  justifyContent: 'center',
}));

const StyledLogo = styled('div')(({ theme }) => ({
  width: 150,
  height: 150,
  borderRadius: '50%',
  background: '#fff',
  backgroundImage: `url(${LogoProvidencia})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
}));

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPinInput, setShowPinInput] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [pinError, setPinError] = useState(false);

  // Usuario estático para desarrollo
  const staticAdmin = {
    username: 'admin',
    password: 'admin123',
    pin: '1234',
    rol: 'admin'
  };

  const staticUser = {
    username: 'usuario',
    password: 'usuario123',
    pin: '0000',
    rol: 'user'
  };

  const handleLogin = async () => {
    try {
      const response = await fetch('http://localhost:8000/usuarios/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setShowPinInput(true);
        setLoginError(false);
        return;
      } else {
        throw new Error('Credenciales incorrectas');
      }
    } catch (error) {
      console.log('Error al conectar con el backend, probando con datos estáticos...');
      
      // Verificación con usuarios estáticos
      if (username === staticAdmin.username && password === staticAdmin.password) {
        setShowPinInput(true);
        setLoginError(false);
      } else if (username === staticUser.username && password === staticUser.password) {
        setShowPinInput(true);
        setLoginError(false);
      } else {
        setLoginError(true);
      }
    }
  };

  const handlePinSubmit = async () => {
    try {
      const response = await fetch('http://localhost:8000/usuarios/verificar-codigo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          codigo: pin,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Guardar información de sesión en localStorage
        localStorage.setItem('auth', JSON.stringify({
          isAuthenticated: true,
          username: data.username || username,
          nombre: data.nombre || "",
          rol: data.rol || 'usuario' // Por defecto asumimos 'user' si no viene rol
        }));

        // Redirigir según el rol
        if ((data.rol || 'usuario') === 'Administrador') {
          navigate('/admin');
        } else {
          navigate('/tablaPacientes');
        }
        return;
      } else {
        throw new Error('PIN incorrecto');
      }
    } catch (error) {
      console.log('Error al conectar con el backend, probando con datos estáticos...');
      
      // Verificación con usuarios estáticos
      if (username === staticAdmin.username && pin === staticAdmin.pin) {
        localStorage.setItem('auth', JSON.stringify({
          isAuthenticated: true,
          username: staticAdmin.username,
          nombre: "adminnistrador",
          rol: staticAdmin.rol
        }));
        navigate('/admin');
      } else if (username === staticUser.username && pin === staticUser.pin) {
        localStorage.setItem('auth', JSON.stringify({
          isAuthenticated: true,
          username: staticUser.username,
          nombre: "usuario",
          rol: staticUser.rol
        }));
        navigate('/tablaPacientes');
      } else {
        setPinError(true);
      }
    }
  };

  return (
    <div className="login">
      <StyledCard>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (showPinInput) {
                handlePinSubmit();
              } else {
                handleLogin();
              }
            }}
          >
            <StyledLogoContainer>
              <StyledLogo />
            </StyledLogoContainer>

            <Typography component="h1" variant="h5" align="center" fontFamily={'monospace'}>
              LOGIN
            </Typography>

            {showPinInput ? (
              <>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="pin"
                  label="PIN"
                  name="pin"
                  type="password"
                  autoComplete="off"
                  value={pin}
                  error={pinError}
                  helperText={pinError && 'PIN incorrecto'}
                  onChange={(e) => setPin(e.target.value)}
                  color="secondary"
                />

                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={!pin}
                >
                  Ingresar
                </Button>
              </>
            ) : (
              <>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="username"
                  label="Nombre de usuario"
                  name="username"
                  autoComplete="off"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  color="secondary"
                />

                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Contraseña"
                  type="password"
                  id="password"
                  autoComplete="off"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  color="secondary"
                />

                {loginError && (
                  <Typography variant="body2" color="error" sx={{ marginBottom: 2 }}>
                    Credenciales incorrectas. Inténtalo nuevamente.
                  </Typography>
                )}

                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={!username || !password}
                >
                  Iniciar sesión
                </Button>
              </>
            )}
          </form>
        </CardContent>
      </StyledCard>
    </div>
  );
};

export default Login;