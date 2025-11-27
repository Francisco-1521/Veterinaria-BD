import React, { useState, useEffect } from 'react';
import { createServicioMedico, getServicio } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function ServicioMedicoForm({ onServicioMedicoAdded }) {
    // ESTADOS para los campos
    const [tipo_servicio, setTipoServicio] = useState('');
    const [especificacion, setEspecificacion] = useState('');
    const [servicio_id, setServicioId] = useState(''); // ID del servicio asociado

    // ESTADOS para el catálogo del dropdown
    const [servicios, setServicios] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar el catálogo de servicios al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a la función de servicio para obtener los servicios disponibles
                const serviciosData = await getServicio();
                
                setServicios(serviciosData);

                // Establecer valor inicial (opcional: el primer elemento o vacío)
                if (serviciosData.length > 0) {
                    setServicioId(serviciosData[0].id_servicio);
                }

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar el catálogo de servicios:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir ID a tipo numérico, asegurando que si está vacío, sea null
        const parsedServicioId = servicio_id ? parseInt(servicio_id, 10) : null;
        
        // Objeto con la data que espera tu API
        const nuevoServicioMedico = { 
            tipo_servicio, 
            especificacion, 
            servicio_id: parsedServicioId 
        };

        try {
            // Llama a la función de servicio para crear el servicio médico
            await createServicioMedico(nuevoServicioMedico);
            alert('Servicio Médico agregado con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setTipoServicio('');
            setEspecificacion('');
            
            // Volver a seleccionar el primer servicio después de guardar
            if (servicios.length > 0) {
                setServicioId(servicios[0].id_servicio);
            }
            
            if (onServicioMedicoAdded) {
                onServicioMedicoAdded(); // Función para recargar la lista de servicios médicos
            }

        } catch (error) {
            console.error("Error al guardar el servicio médico:", error);
            alert('Error al guardar el servicio médico. Revise la consola.');
        }
    };

    // Muestra estado de carga
    if (loading) {
        return <h3>Cargando opciones de servicios...</h3>;
    }
    
    // Muestra mensaje si no hay servicios para asignar
    if (servicios.length === 0) return <h3>No se puede registrar un servicio médico: No hay Servicios registrados.</h3>;

    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">➕</div> 
                <h3>Registrar Detalle de Servicio Médico</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Tipo de Servicio (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="tipo_servicio">Tipo de Servicio Médico</label>
                        <select id="tipo_servicio" value={tipo_servicio} onChange={(e) => setTipoServicio(e.target.value)} required>
                            <option value="">Seleccionar tipo</option>
                            <option value="Diagnóstico">Diagnóstico</option>
                            <option value="Tratamiento">Tratamiento</option>
                            <option value="Preventivo">Preventivo</option>
                            <option value="Seguimiento">Seguimiento</option>
                        </select>
                    </div>

                    {/* FILA 1: Especificación */}
                    <div className="form-group">
                        <label htmlFor="especificacion">Especificación</label>
                        <input type="text" id="especificacion" placeholder="Detalles o resultados del servicio" value={especificacion} onChange={(e) => setEspecificacion(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: Servicio Asociado (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="servicio_id">Servicio (Consulta/Estética/etc.)</label>
                        <select id="servicio_id" value={servicio_id} onChange={(e) => setServicioId(e.target.value)} required>
                            <option value="">Seleccionar servicio</option>
                            {servicios.map(servicio => (
                                <option 
                                    key={servicio.id_servicio} 
                                    value={servicio.id_servicio}>
                                    {/* Muestra el tipo y nombre del servicio */}
                                    {servicio.tipo} - {servicio.nombre} 
                                </option>
                            ))}
                        </select>
                    </div>

                    <div></div> {/* Espacio vacío para la cuadrícula */}

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Guardar Detalle</button>
                </div>
            </form>
        </div>
    );
}

export default ServicioMedicoForm;