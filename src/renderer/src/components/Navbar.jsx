import React, { useEffect, useState } from 'react';
import '../styles/NavbarStyles.css';
import { Dropdown } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import { FaUser } from "react-icons/fa";


export default function Navbar() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");

  useEffect(() => {
    const authData = JSON.parse(localStorage.getItem("auth"));
    if (authData?.isAuthenticated) {
      setUsername(authData.nombre);
    }
  }, []);

  const handleTableSelect = (table) => {
    navigate(`/${table}`);
  };

  const handleCerrarSesion = (e) => {
    e.preventDefault();
    localStorage.removeItem('auth');
    setUsername("");
    navigate('/');
  };

  return (
    <nav className='NavbarItems'>
      <h1 className='logo'>
        Clinica Providencia <i className='fa fa-flask'></i>
      </h1>

      <div className="navbar-content">
        <ul className='nav-menu'>
          {/* Pacientes */}
          <li className='nav-links'>
            <Dropdown>
              <Dropdown.Toggle id='pacientes-dropdown' className='nav-button'>
                <i className='fas fa-user-group'></i> Pacientes
              </Dropdown.Toggle>
              <Dropdown.Menu variant='dark'>
                <Dropdown.Item onClick={() => handleTableSelect('registrarPaciente')}>
                  Registrar paciente
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTableSelect('tablaPacientes')}>
                  Tabla de pacientes
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTableSelect('archivados')}>
                  Archivados
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </li>

          {/* Sesiones */}
          <li className='nav-links'>
            <Dropdown>
              <Dropdown.Toggle id='sesiones-dropdown' className='nav-button'>
                <i className='fas fa-comments'></i> Sesiones
              </Dropdown.Toggle>
              <Dropdown.Menu variant='dark'>
                <Dropdown.Item onClick={() => handleTableSelect('registrarSesion')}>
                  Registrar sesión
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTableSelect('tablaSesiones')}>
                  Tabla de sesiones
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </li>

          {/* Reportes */}
          <li className='nav-links'>
            <Dropdown>
              <Dropdown.Toggle id='reportes-dropdown' className='nav-button'>
                <i className='fas fa-file-lines'></i> Reportes
              </Dropdown.Toggle>
              <Dropdown.Menu variant='dark'>
                <Dropdown.Item onClick={() => handleTableSelect('reportes')}>
                  Generar Reporte
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTableSelect('dataset')}>
                  Dataset
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </li>
        </ul>

        {/* Usuario */}
        {username && (
          <div className='user-section'>
            <Dropdown align="end">
              <Dropdown.Toggle id='user-dropdown' className='user-button'>
                {/* Avatar con ícono de usuario */}
                <div className="user-avatar">
                  <FaUser className="user-icon" />
                </div>


                {/* Info del usuario */}
                <div className="user-info">
                  <span className="user-label">Usuario</span>
                  <span className="username">{username}</span>
                </div>

                {/* Flecha */}
                <i className="fas fa-chevron-down dropdown-arrow"></i>
              </Dropdown.Toggle>
              <Dropdown.Menu variant='dark' className="user-dropdown-menu">
                <Dropdown.Item onClick={handleCerrarSesion} className="logout-item">
                  <i className="fas fa-sign-out-alt"></i> Cerrar Sesión
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        )}
      </div>
    </nav>
  );
}
