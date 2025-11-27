// client/src/components/MascotaForm.js
import React, { useState, useEffect } from 'react';
import { createEspecialidadVeterinario, getRolEmpleado } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function EspecialidadVeterinarioForm({ onEspecialdadVeterinarioAdded }) {
    const [especialidad, setEspecialidad] = useState('');
    const [cedula_profesional, setCedulaProfesional] = useState('');
    const [rol_empleado_id, setRolEmpleadoId] = useState('');

    // NUEVOS ESTADOS para los catálogos
    const [rol_empleado, setRolEmpleado] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar los catálogos al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a las nuevas funciones de servicio
                const [rolEmpleadoData] = await Promise.all([
                    getRolEmpleado()
                ]);
                
                setRolEmpleado(rolEmpleadoData);

                // Establecer valor inicial (opcional: el primer elemento o vacío)
                if (rolEmpleadoData.length > 0) setRolEmpleadoId(rolEmpleadoData[0].id_rol_empleado);

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar los catálogos:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir a entero, asegurando que si está vacío, sea null (para opcionales)
        const parsedRolEmpleadoId = rol_empleado_id ? parseInt(rol_empleado_id, 10) : null;
        
        // Objeto con la data que espera tu API
        const nuevaEspecialidadVeterinario = {  
            especialidad,  
            cedula_profesional, 
            rol_empleado_id: parsedRolEmpleadoId };

        try {
            await createEspecialidadVeterinario(nuevaEspecialidadVeterinario);
            alert('Especialidad de veterinario agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setEspecialidad('');
            setCedulaProfesional('');
            if (onEspecialdadVeterinarioAdded) {
                onEspecialdadVeterinarioAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar la mascota. Revise la consola.');
        }
    };

    if (loading) {
        return <h3>Cargando opciones de empleados...</h3>;
    }
    
    if (rol_empleado.length === 0) return <h3>No se puede registrar una especialidad: No hay empleados registrados.</h3>;

    return (
        <div className="form-container"> 
            <div className="form-header"> 
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Registrar Especialidad de Veterinario</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: especialidad */}
                    <div className="form-group">
                        <label htmlFor="especialidad">Especialidad</label>
                        <input type="text" id="especialidad" placeholder="Especialidad del empleado" value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} required />
                    </div>
                    
                    {/* FILA 1: Cedula profesional */}
                    <div className="form-group">
                        <label htmlFor="cedula_profesional">Cedula profesional</label>
                        <input type="text" id="cedula_profesional" placeholder="Cedula profesional" value={cedula_profesional} onChange={(e) => setCedulaProfesional(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Nombre del empleado (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="rol_empleado_id">Nombre del empleado</label>
                        <select id="rol_empleado_id" value={rol_empleado_id} onChange={(e) => setRolEmpleadoId(e.target.value)} required>
                            <option value="">Seleccionar empleado</option>
                            {rol_empleado.map(empleado => (
                                <option key={empleado.id_rol_empleado} value={empleado.id_rol_empleado}>
                                    {empleado.nombre}
                                </option>
                            ))}
                        </select>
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

export default EspecialidadVeterinarioForm;