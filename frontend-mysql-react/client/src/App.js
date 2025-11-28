import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import MascotaList from './components/MascotaList';
import MascotaForm from './components/MascotaForm';
import ClienteForm from './components/ClienteForm'
import RolEmpleadoForm from './components/RolEmpleadoForm';
import EspecialidadVeterinarioForm  from './components/EspecialidadVeterinarioForm';
import HistoriaClinicaForm from './components/HistoriaClinicaForm';
import MedicamentoForm from './components/MedicamentoForm';
import PrescripcionForm from './components/PrescripcionForm';
import RazaForm from './components/RazaForm';
import ServicioForm from './components/ServicioForm';
import ServicioMedicoForm from './components/ServicioMedicoForm';
import ServicioTiendaForm from './components/ServicioTiendaForm';
import EspecieForm from './components/EspecieForm';
import PagoForm from './components/PagoForm';
import FacturaForm from './components/FacturaForm';
import CitaForm from './components/CitaForm';
import ReciboForm from './components/ReciboForm';
import CitaList from './components/CitaList';
import ClienteList from './components/ClienteList';
import EspecialidadVeterinarioList from './components/EspecialidadVeterinarioList';
import EspecieList from './components/EspecieList';
import FacturaList from './components/FacturaList';
import HistoriaClinicaList from './components/HistoriaClincaList';
import MedicamentoList from './components/MedicamentoList';
import PagoList from './components/PagoList';
import PrescripcionList from './components/PrescripcionList';
import RazaList from './components/RazaList';
import RolEmpleadoList from './components/RolEmpleadoList';
import ServicioList from './components/ServicioList';
import ServicioMedicoList from './components/ServicioMedicoList';
import ServicioTiendaList from './components/ServicioTiendaList';
import ReciboList from './components/ReciboList';
import Home from "./components/Home";
import { useState } from "react";


const styles = {
    navbarContainer: {
        width: '100%',
        background: 'linear-gradient(90deg, #6d6cc8ff, #A0E3D2)',
        padding: '12px 10px',
        boxShadow: '0 3px 5px rgba(0,0,0,0.15)',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        paddingLeft: '20px',
    },
    navbar: {
        display: 'flex',
        flexWrap: 'nowrap',
        overflowX: 'auto',
        gap: '12px',
        paddingBottom: '5px',
    },
    navLink: {
        textDecoration: 'none',
        padding: '10px 14px',
        background: '#ffffff',
        borderRadius: '20px',
        fontWeight: '600',
        whiteSpace: 'nowrap',
        transition: '0.25s',
        border: '1px solid #dfeceb',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    },
    navLinkHover: {
        background: '#e8f5e9',
        transform: 'scale(1.06)',
        boxShadow: '0 3px 6px rgba(0,0,0,0.15)',
    },
    title: {
        textAlign: 'center',
        margin: '25px auto',
        padding: '15px 30px',
        width: 'fit-content',
        background: '#ffffff',
        borderRadius: '16px',
        border: '2px solid #c8e6c9',
        fontSize: '30px',
        fontWeight: '700',
        color: '#1f1b5eff',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  },
};

const NavItem = ({ to, children }) => {
    const [hover, setHover] = useState(false);

    return (
        <Link 
            to={to}
            style={{
                ...styles.navLink,
                ...(hover ? styles.navLinkHover : {}),
            }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
        >
            {children}
        </Link>
    );
};

// Componente simple de barra de navegación para moverse entre vistas
const Navbar = () => (
    <div style={styles.navbarContainer}>
        <nav style={styles.navbar}>
            <NavItem to="/">🏠 Home</NavItem>
            <NavItem to="/mascotas">🐾 Mascotas</NavItem>
            <NavItem to="/cita">📅 Citas</NavItem>
            <NavItem to="/cliente">👤 Clientes</NavItem>
            <NavItem to="/especialidad_veterinario">🩺 Especialidades</NavItem>
            <NavItem to="/especie">🐶 Especies</NavItem>
            <NavItem to="/factura">🧾 Facturas</NavItem>
            <NavItem to="/historia_clinica">📚 Historias</NavItem>
            <NavItem to="/medicamento">💊 Medicamentos</NavItem>
            <NavItem to="/pago">💳 Pagos</NavItem>
            <NavItem to="/prescripcion">📖 Prescripciones</NavItem>
            <NavItem to="/raza">🐕 Razas</NavItem>
            <NavItem to="/rol_empleado">🧑‍⚕️ Empleados</NavItem>
            <NavItem to="/servicio">🛠️ Servicios</NavItem>
            <NavItem to="/servicio_medico">⚕️ Servicios Médicos</NavItem>
            <NavItem to="/servicio_tienda">🛍️ Tienda</NavItem>
            <NavItem to="/recibo">🧾 Recibos</NavItem>
            
            {/* Acciones */}
            <NavItem to="/mascotas/crear">✨ Crear Mascota</NavItem>
            <NavItem to="/clientes/agregar">✨ Agregar Cliente</NavItem>
            <NavItem to="/rol_empleado/nuevo">✨ Nuevo Empleado</NavItem>
            <NavItem to="/especialidad_veterinario/nuevo">✨ Nueva Especialidad</NavItem>
            <NavItem to="/historia_clinica/nuevo">✨ Nueva Historia</NavItem>
            <NavItem to="/medicamento/nuevo">✨ Nuevo Medicamento</NavItem>
            <NavItem to="/prescripcion/nuevo">✨ Nueva Prescripción</NavItem>
            <NavItem to="/raza/nuevo">✨ Nueva Raza</NavItem>
            <NavItem to="/servicio/nuevo">✨ Nuevo Servicio</NavItem>
            <NavItem to="/servicio_medico/nuevo">✨ Nuevo Servicio Médico</NavItem>
            <NavItem to="/servicio_tienda/nuevo">✨ Servicio de Tienda</NavItem>
            <NavItem to="/especie/nuevo">✨ Nueva Especie</NavItem>
            <NavItem to="/pago/nuevo">✨ Nuevo Pago</NavItem>
            <NavItem to="/factura/nuevo">✨ Nueva Factura</NavItem>
            <NavItem to="/cita/nuevo">✨ Nueva Cita</NavItem>
            <NavItem to="/recibo/nuevo">✨ Nuevo Recibo</NavItem>
        </nav>
    </div>
);

function App() {
  return (
        // 2. Envolver toda la aplicación en BrowserRouter
        <BrowserRouter>
            <div className="App">
                <h1 style={styles.title}>Sistema de Gestión de Veterinaria</h1>
                
                {/* 3. Mostrar la barra de navegación en todas las páginas */}
                <Navbar /> 
                
                {/* 4. Definir las Rutas */}
                <Routes>
                    <Route path="/" element={<Home />} />
                    
                    <Route path="/mascotas/crear" element={<MascotaForm />} />
                    <Route path="/mascotas" element={<MascotaList />} />
                    
                    <Route path="/clientes/agregar" element={<ClienteForm/>} />
                    <Route path="/cliente" element={<ClienteList/>} />

                    <Route path="/cita/nuevo" element={<CitaForm/>} />
                    <Route path="/cita" element={<CitaList/>} />

                    <Route path="/especie/nuevo" element={<EspecieForm/>} />
                    <Route path="/especie" element={<EspecieList/>} />

                    <Route path="/especialidad_veterinario/nuevo" element={<EspecialidadVeterinarioForm/>} />
                    <Route path="/especialidad_veterinario" element={<EspecialidadVeterinarioList/>} />

                    <Route path="/factura/nuevo" element={<FacturaForm/>} />
                    <Route path="/factura" element={<FacturaList/>} />

                    <Route path="/historia_clinica/nuevo" element={<HistoriaClinicaForm/>} />
                    <Route path="/historia_clinica" element={<HistoriaClinicaList/>} />

                    <Route path="/medicamento/nuevo" element={<MedicamentoForm/>} />
                    <Route path="/medicamento" element={<MedicamentoList/>} />

                    <Route path="/pago/nuevo" element={<PagoForm/>} />
                    <Route path="/pago" element={<PagoList/>} />

                    <Route path="/prescripcion/nuevo" element={<PrescripcionForm/>} />
                    <Route path="/prescripcion" element={<PrescripcionList/>} />

                    <Route path="/raza/nuevo" element={<RazaForm/>} />
                    <Route path="/raza" element={<RazaList/>} />

                    <Route path="/rol_empleado/nuevo" element={<RolEmpleadoForm/>} />
                    <Route path="/rol_empleado" element={<RolEmpleadoList/>} />

                    <Route path="/servicio/nuevo" element={<ServicioForm/>} />
                    <Route path="/servicio" element={<ServicioList/>} />

                    <Route path="/servicio_medico/nuevo" element={<ServicioMedicoForm/>} />
                    <Route path="/servicio_medico" element={<ServicioMedicoList/>} />

                    <Route path="/servicio_tienda/nuevo" element={<ServicioTiendaForm/>} />
                    <Route path="/servicio_tienda" element={<ServicioTiendaList/>} />

                    <Route path="/recibo/nuevo" element={<ReciboForm/>} />
                    <Route path="/recibo" element={<ReciboList/>} />

                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;