import React from 'react';
import '../styles/NavbarStyles.css';
import { Dropdown } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  const handleTableSelect = (table) => {
    navigate(`/${table}`);
  };

  const handleCerrarSesion = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    navigate('/');
  };
  return (

    <nav className='NavbarItems'>
      <h1 className='logo'>
        Clinica Providencia <i className='fa fa-flask'></i>
      </h1>
      <ul className='nav-menu'>


        <li className='nav-links'>
          <Dropdown>
            <Dropdown.Toggle id='tables-dropdown' className='nav-button'>
              <i className='fa-solid fa-table'></i> Pacientes
            </Dropdown.Toggle>
            <Dropdown.Menu variant='dark' className='tables-dropdown-menu'>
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

        <li className='nav-links'>
          <Dropdown>
            <Dropdown.Toggle id='tables-dropdown' className='nav-button'>
              <i className='fa-solid fa-table'></i> Sesiones
            </Dropdown.Toggle>
            <Dropdown.Menu variant='dark' className='tables-dropdown-menu'>
              <Dropdown.Item onClick={() => handleTableSelect('registrarSesion')}>
                Registrar sesion
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleTableSelect('tablaSesiones')}>
                Tabla de sesiones
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </li>

        <li className='nav-links'>
          <Link to='/reportes'>
            <i className='fa-solid fa-right-to-bracket'></i> Reportes
          </Link>
        </li>

        <li className='nav-links'>
          <a href='/' onClick={handleCerrarSesion}>
            <i className='fa-solid fa-right-to-bracket'></i> Cerrar Sesión
          </a>
        </li>
      </ul>
    </nav>



  );
}
