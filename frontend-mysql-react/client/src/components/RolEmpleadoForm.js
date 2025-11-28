import React, { useState } from 'react';
import { createRolEmpleado } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function RolEmpleadoForm({ onRolEmpleadoAdded }) {
    const [telefono, setTelefono] = useState('');
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [puesto, setPuesto] = useState('');
    const [correo, setCorreo] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Objeto con la data que espera tu API
        const nuevoRolEmpleado = { 
            telefono: parseInt(telefono, 10),
            nombre, 
            apellido,
            puesto, 
            correo };

        try {
            await createRolEmpleado(nuevoRolEmpleado);
            alert('Empleado agregadao con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setTelefono('');
            setNombre('');
            setApellido('');
            setPuesto('');
            setCorreo('');
            if (onRolEmpleadoAdded) {
                onRolEmpleadoAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar al empleado. Revise la consola.');
        }
    };

    return (
        <div className="form-container"> 
            <div className="form-header"> 
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Registrar Rol de Empleado</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: Nombre */}
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre</label>
                        <input type="text" id="nombre" placeholder="Nombre(s)" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: RUAC */}
                    <div className="form-group">
                        <label htmlFor="apellido">Apellidos</label>
                        <input type="text" id="apellido" placeholder="Apellidos" value={apellido} onChange={(e) => setApellido(e.target.value)} required />
                    </div>

                    {/* FILA 3: Telefono */}
                    <div className="form-group">
                        <label htmlFor="telefono">Telefono</label>
                        <input type="number" id="telefono" placeholder="Ingresa tu número telefonico" value={telefono} onChange={(e) => setTelefono(e.target.value)} required />
                    </div>
                    
                    {/* FILA 4: Puesto */}
                    <div className="form-group">
                        <label htmlFor="puesto">Puesto</label>
                        <input type="text" id="puesto" placeholder="Ingresa el puesto" value={puesto} onChange={(e) => setPuesto(e.target.value)} required />
                    </div>
                    
                    {/* FILA 5: Correo */}
                    <div className="form-group">
                        <label htmlFor="correo">Correo electronico</label>
                        <input type="text" id="correo" placeholder="Ingresa el correo electroico" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
                    </div>
                    

                    {/* Dejamos el segundo espacio de la fila 4 vacío para alineación */}
                    <div></div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> {/* Área del botón */}
                    <button type="submit">Guardar</button>
                </div>
            </form>
        </div>
    );
}

export default RolEmpleadoForm;