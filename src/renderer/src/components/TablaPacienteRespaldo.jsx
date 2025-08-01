import React, { useEffect, useState } from 'react';
import { Form, FormLabel, Modal, ModalBody, ModalHeader, ModalTitle, Table, FormGroup, FormControl, ModalFooter, Button } from 'react-bootstrap';

import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';


export default function TablePaciente() {
  const [nombre, setNombre] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [edad, setEdad] = useState("");
  const [escolaridad, setEscolaridad] = useState("");
  const [unidadEducativa, setUnidadEducativa] = useState("");
  const [fechaIngreso, setFechaIngreso] = useState("");
  const [motivoIngreso, setMotivoIngreso] = useState("");



  
  
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedRegistro, setSelectedRegistro] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [newRegistro, setNewRegistro] = useState({});
  const [validated, setValidated] = useState(false);
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  
  
  const token = localStorage.getItem('token');
  const navigate = useNavigate();
  const URL = 'http://127.0.0.1:8000/pacientes';
  useEffect(() => {        
    fetchData();
  }, []);
  
    
  const handleVerRegistro = (registro) => {
    setSelectedRegistro(registro);
    setShowModal(true);
    setEditMode(false);
    setNewRegistro({});
  };
  const handleCloseModal = () => {
    setShowModal(false);
  };

  
  const handleShow = (registro) => {
    setSelectedRegistro(registro);
    setShow(true);
  }
  
  
  const handleEditRegistro = (registro) => {
    const editRegistro = { ...registro };
  
  
    setSelectedRegistro(editRegistro);
    setShowModal(true);
    setEditMode(true);
    setNewRegistro({});
  };


  
  
  

  const handleCreateRegistro = () => {        
    setSelectedRegistro(null);
    setShowModal(true);
    setEditMode(false);
  };


  const handleInputChange = (key, value) => {
    if (editMode) {
      setSelectedRegistro((prevRegistro) => ({
        ...prevRegistro,
        [key]: value,
      }));
    } else {
      setNewRegistro((prevRegistro) => ({
        ...prevRegistro,
        [key]: value,
      }));
    }
  };
  

  const handleGuardarCreateRegistro = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (form.checkValidity()) {
      const nuevoRegistro = {
        nombre: nombre, 
        fechaNacimiento: fechaNacimiento,
        edad: edad,
        escolaridad: escolaridad,
        unidadEducativa: unidadEducativa,
        fechaIngreso: fechaIngreso,
        motivoIngreso: motivoIngreso
        
      };
  
      
      try {
        const response = await fetch(URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
            
          },
          body: JSON.stringify(nuevoRegistro),
        });
    
        if (response.ok) {
          setShowModal(false);
          setNombre("");
          setFechaNacimiento("");
          setEdad("");
          setEscolaridad("");
          setUnidadEducativa("");
          setFechaIngreso("");
          setMotivoIngreso("");
          fetchData();
        } else {
          console.error('Error al guardar el registro');
        }
      } catch (error) {
        console.error('Error en la solicitud POST', error);
      }
    }else{
      setValidated(true);
    }
    
    
  };
  
  

  const handleSaveEditRegistro = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (form.checkValidity()) {
      try {
        const response = await fetch(`${URL}/${selectedRegistro.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(selectedRegistro),
        });
  
        if (response.status === 401) {
          navigate('/');
          return;
        }

        if (response.ok) {
          setShowModal(false);
          fetchData();
        } else {
          console.error('Error al guardar los cambios del registro');
        }
      } catch (error) {
        console.error('Error en la comunicación con el backend', error);
      }
    }else{
      setValidated(true);
    }
  };


  const handleEliminarRegistro = async (registro) => {
    try {
      // Realiza la petición al backend para eliminar el registro
      const response = await fetch(`${URL}/${registro}`, {
        method: 'DELETE'
      });

      if (response.status === 401) {
        navigate('/');
        return;
      }
  
      if (response.ok) {
        // Registro eliminado exitosamente
        fetchData();
        setShow(false)
         // Actualizar los datos de la tabla
      } else {
        // Manejar errores en la respuesta del backend
        console.error('Error al eliminar el registro');
      }
    } catch (error) {
      // Manejar errores en la comunicación con el backend
      console.error('Error en la comunicación con el backend', error);
    }
  };




  const renderModalData = () => {
    if (selectedRegistro && !editMode) {
      return (
        <ModalBody>
          <Form>
            {Object.entries(selectedRegistro).map(([key, value]) => (
              <FormGroup key={key} className="mb-3" controlId={`formField_${key}`}>
                <FormLabel style={{ color: "red" }}>{key}</FormLabel>
                <FormControl type="text" value={value} readOnly plaintext />
              </FormGroup>
            ))}
          </Form>
        </ModalBody>
        
      );
    } else if (selectedRegistro && editMode) {
      return (
        <>
          <ModalBody>
            <Form noValidate validated={validated} onSubmit={handleSaveEditRegistro}>
              <FormGroup className="mb-3" controlId="formField_nombre">
                <FormLabel style={{ color: "red" }}>Nombre</FormLabel>
                <FormControl
                  type="text"
                  value={selectedRegistro.nombre}
                  onChange={(e) => handleInputChange('nombre', e.target.value)}
                  required
                />
                <FormControl.Feedback type="invalid">
                  Este campo es requerido.
                </FormControl.Feedback>
              </FormGroup> 

              <FormGroup className="mb-3" controlId="formField_nombre">
                <FormLabel style={{ color: "red" }}>Fecha de nacimiento</FormLabel>
                <FormControl
                  type="text"
                  value={selectedRegistro.fechaNacimiento}
                  onChange={(e) => handleInputChange('fechaNacimiento', e.target.value)}
                  required
                />
                <FormControl.Feedback type="invalid">
                  Este campo es requerido.
                </FormControl.Feedback>
              </FormGroup>    

              <FormGroup className="mb-3" controlId="formField_nombre">
                <FormLabel style={{ color: "red" }}>Edad</FormLabel>
                <FormControl
                  type="email"
                  value={selectedRegistro.edad}
                  onChange={(e) => handleInputChange('edad', e.target.value)}
                  required
                />
                <FormControl.Feedback type="invalid">
                  Este campo es requerido.
                </FormControl.Feedback>
              </FormGroup>   

              <FormGroup className="mb-3" controlId="formField_nombre">
                <FormLabel style={{ color: "red" }}>Escolaridad</FormLabel>
                <FormControl
                  type="text"
                  value={selectedRegistro.escolaridad}
                  onChange={(e) => handleInputChange('escolaridad', e.target.value)}
                  required
                />
                <FormControl.Feedback type="invalid">
                  Este campo es requerido.
                </FormControl.Feedback>
              </FormGroup>   

              <FormGroup className="mb-3" controlId="formField_nombre">
                <FormLabel style={{ color: "red" }}>Unidad Educativa</FormLabel>
                <FormControl
                  type="text"
                  value={selectedRegistro.unidadEducativa}
                  onChange={(e) => handleInputChange('unidadEducativa', e.target.value)}
                  required
                />
                <FormControl.Feedback type="invalid">
                  Este campo es requerido.
                </FormControl.Feedback>
              </FormGroup>   

              

              

              
              <Button variant="success" type="submit">Editar</Button>
              <Button onClick={handleCloseModal}>Cancelar</Button>
            </Form>
          </ModalBody>
        </>
      );
      
    } else if (!editMode) {
      return (
        <>
      <Modal.Body>
        <Form noValidate validated={validated} onSubmit={handleGuardarCreateRegistro}>
          <Form.Group className="mb-3" controlId="formNombre">
            <Form.Label style={{ color: "red" }}>Nombre</Form.Label>
            <Form.Control
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoFocus
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formNombre">
            <Form.Label style={{ color: "red" }}>Fecha de nacimiento</Form.Label>
            <Form.Control
              type="text"
              value={fechaNacimiento}
              onChange={(e) => setFechaNacimiento(e.target.value)}
              autoFocus
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formNombre">
            <Form.Label style={{ color: "red" }}>Edad</Form.Label>
            <Form.Control
              type="email"
              value={edad}
              onChange={(e) => setEdad(e.target.value)}
              autoFocus
              required
            />
          </Form.Group>


          <Form.Group className="mb-3" controlId="formNombre">
            <Form.Label style={{ color: "red" }}>Escolaridad</Form.Label>
            <Form.Control
              type="text"
              value={escolaridad}
              onChange={(e) => setEscolaridad(e.target.value)}
              s
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formNombre">
            <Form.Label style={{ color: "red" }}>Unidad educativa</Form.Label>
            <Form.Control
              type="text"
              value={unidadEducativa}
              onChange={(e) => setUnidadEducativa(e.target.value)}
              autoFocus
              required
            />
          </Form.Group>
          
          
          

          
          <Button variant='success' type='submit'>Registrar </Button>
          <Button variant="danger" onClick={handleCloseModal}>Cancelar</Button>
        </Form>
      </Modal.Body>
      
    </>
      );
    }
  };

  




  const fetchData = async () => {
    try {
      const response = await fetch(URL, {
        
      });

      if (response.status === 401) {
        navigate('/');
      }

      const jsonData = await response.json();
      setData(jsonData);
    } catch (error) {
      console.log(error);
    }
  };  
  const renderHeaders = () => {
    if (data.length === 0) {
      return null;
    }
    const headers = Object.keys(data[0]);
    return (
      <thead>
        <tr>
          {headers.map((header) => (
            header !== 'id' &&  <th key={header}>{header}</th>
          ))}
          <th>Ver registro</th>
          <th>Editar</th>
          <th>Eliminar</th>
        </tr>
      </thead>
    );
  };

  const renderRows = () => {
    return (
      <tbody>
        {data.map((item, index) => {
          return (
            <tr key={index}>
              {Object.entries(item).map(([key, value]) => (
                key !== 'id'  && <td key={key}>{value}</td>
              ))}
              <td>
                <button className="btn btn-success" onClick={() => handleVerRegistro(item)}>
                  <i className="fa-solid fa-eye"></i>
                </button>
              </td>
              <td>
                <button className="btn btn-warning"onClick={() => handleEditRegistro(item)} >
                  <i className="fa-solid fa-pen-to-square"></i>
                </button>
              </td>
              <td>
              <button className="btn btn-danger" onClick={() =>handleShow(item)}>
                <i className="fa-sharp fa-solid fa-trash"></i>
              </button>

              </td>
            </tr>
          );
        })}
      </tbody>
    );
  };

  

  return (
    <>
      <div>
        <Navbar/>
        <div className="tabla-div">
          <Table responsive  bordered hover variant="dark">
            {renderHeaders()}
            {renderRows()}
          </Table>
        </div>
        <div className="btn-crear-div">
          <button className="btn btn-success btn-crear" onClick={handleCreateRegistro} >
            CREAR REGISTRO
          </button>
        </div>
      </div>
      <Modal show={showModal} onHide={handleCloseModal}>
        <ModalHeader closeButton>
          <ModalTitle style={{ color: "red" }}>
            {editMode ? 'Editar Registro' :
              selectedRegistro ? 'Detalles del registro' :
                'Crear registro'}
          </ModalTitle>
        </ModalHeader>
        {renderModalData()}
      </Modal>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title style={{color:'red'}}>Seguro que desea eliminar el registro?</Modal.Title>
        </Modal.Header>
        <Modal.Body>El registro "{selectedRegistro && selectedRegistro.nombre}"sera eliminado</Modal.Body>
        <Modal.Footer>
          <Button variant="warning" onClick={handleClose}>
            Close
          </Button>
          <Button variant="danger" onClick={() =>handleEliminarRegistro(selectedRegistro &&selectedRegistro.id)}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>
      
      
      
    </>
  );
}
