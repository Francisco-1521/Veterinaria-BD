import React, { useState, useEffect } from 'react';
import { createServicio, getRolEmpleado } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function ServicioForm({ onServicioAdded }) {
    // ESTADOS para los campos del servicio
    const [tipo, setTipo] = useState('');
    const [nombre, setNombre] = useState('');
    const [precio, setPrecio] = useState('');
    const [rolEmpleado_id, setRolEmpleadoId] = useState(''); // ID del empleado que realiza el servicio

    // ESTADOS para el catálogo del dropdown
    const [empleados, setEmpleados] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar el catálogo de empleados al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a la función de servicio para obtener los roles de empleado
                const empleadosData = await getRolEmpleado();
                
                setEmpleados(empleadosData);

                // Establecer valor inicial (el primer elemento o vacío)
                if (empleadosData.length > 0) {
                    setRolEmpleadoId(empleadosData[0].id_rol_empleado);
                }

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar el catálogo de empleados:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir IDs y Precio a tipos numéricos, asegurando que si está vacío, sea null
        const parsedEmpleadoId = rolEmpleado_id ? parseInt(rolEmpleado_id, 10) : null;
        const parsedPrecio = precio ? parseFloat(precio) : null;
        
        // Objeto con la data que espera tu API
        const nuevoServicio = { 
            tipo, 
            nombre, 
            precio: parsedPrecio, 
            rolEmpleado_id: parsedEmpleadoId 
        };

        try {
            // Llama a la función de servicio para crear el servicio
            await createServicio(nuevoServicio);
            alert('Servicio agregado con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setTipo('');
            setNombre('');
            setPrecio('');
            // No reseteamos el ID del empleado, sino que lo volvemos a poner en el primer elemento
            if (empleados.length > 0) {
                setRolEmpleadoId(empleados[0].id_rol_empleado);
            }
            
            if (onServicioAdded) {
                onServicioAdded(); // Función para recargar la lista de servicios
            }

        } catch (error) {
            console.error("Error al guardar el servicio:", error);
            alert('Error al guardar el servicio. Revise la consola.');
        }
    };

    // Muestra estado de carga
    if (loading) {
        return <h3>Cargando opciones de empleados...</h3>;
    }
    
    // Muestra mensaje si no hay empleados para asignar el servicio
    if (empleados.length === 0) return <h3>No se puede registrar un servicio: No hay Empleados registrados.</h3>;

    return (
        <div className="form-container"> {/* Contenedor principal con estilo */}
            <div className="form-header"> {/* Encabezado con icono */}
                <div className="icon-circle">🛒</div> {/* Simulación de Icono */}
                <h3>Registrar Servicio</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: Tipo */}
                    <div className="form-group">
                        <label htmlFor="tipo">Tipo de Servicio</label>
                        <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} required>
                            <option value="">Seleccionar tipo</option>
                            <option value="Consulta">Consulta</option>
                            <option value="Estética">Estética</option>
                            <option value="Cirugía">Cirugía</option>
                            <option value="Vacunación">Vacunación</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>

                    {/* FILA 1: Nombre */}
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre del Servicio</label>
                        <input type="text" id="nombre" placeholder="Ej. Desparasitación, Baño Básico" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: Precio */}
                    <div className="form-group">
                        <label htmlFor="precio">Precio ($)</label>
                        <input type="number" id="precio" placeholder="0.00" value={precio} onChange={(e) => setPrecio(e.target.value)} required min="0" step="0.01" />
                    </div>
                    
                    {/* FILA 2: Empleado (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="rolEmpleado_id">Empleado Asignado</label>
                        <select id="rolEmpleado_id" value={rolEmpleado_id} onChange={(e) => setRolEmpleadoId(e.target.value)} required>
                            <option value="">Seleccionar empleado</option>
                            {empleados.map(empleado => (
                                <option 
                                    key={empleado.id_rol_empleado} 
                                    value={empleado.id_rol_empleado}>
                                    {/* Muestra el nombre y el rol, si están disponibles */}
                                    {empleado.nombre} ({empleado.rol || 'N/A'}) 
                                </option>
                            ))}
                        </select>
                    </div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Guardar Servicio</button>
                </div>
            </form>
        </div>
    );
}

export default ServicioForm;