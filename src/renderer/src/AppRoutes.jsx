import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './components/Login'
import Home from './components/Home'
import TablePacientes from './components/TablePacientes'
import RegistrarPaciente from './components/RegistrarPaciente'
// import RegistrarSesion from './components/RegistrarSesion'
import RegistrarSesion from './components/RegistrarSesion/index'
import TableSesiones from './components/TableSesiones'
import AdminUsuarios from './components/AdminUsuarios'
import GeneradorReporte from './components/GeneradorReporte'
import TableArchivados from './components/TableArchivados'
import Dataset from './components/Dataset'
const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/" element={<Login />} />
        <Route path='/Home' element={<Home />} />
        <Route path='/tablaPacientes' element={<TablePacientes />}></Route>
        <Route path='/tablaSesiones' element={<TableSesiones />}></Route>
        <Route path='/registrarPaciente' element={<RegistrarPaciente />}></Route>
        <Route path='/registrarSesion' element={<RegistrarSesion />}></Route>
        <Route path="/admin" element={<AdminUsuarios/>}></Route>
        <Route path="/reportes" element={<GeneradorReporte/>}></Route>
        <Route path="/archivados" element={<TableArchivados/>}></Route>
        <Route path="/dataset" element={<Dataset/>}></Route>



      </Routes>
    </BrowserRouter>

  )
}
export default AppRoutes