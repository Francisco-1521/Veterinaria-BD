import React, { useState, useEffect } from 'react';
import { createServicioTienda, getServicio } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function ServicioTiendaForm({ onServicioTiendaAdded }) {
    // ESTADOS para los campos
    const [nombre_producto, setNombreProducto] = useState('');
    const [cantidad, setCantidad] = useState('');
    const [servicio_id, setServicioId] = useState(''); // ID del servicio asociado (dropdown)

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

        // 1. Convertir ID y Cantidad a tipos numéricos
        const parsedServicioId = servicio_id ? parseInt(servicio_id, 10) : null;
        const parsedCantidad = cantidad ? parseInt(cantidad, 10) : null;
        
        // Objeto con la data que espera tu API
        const nuevoServicioTienda = { 
            nombre_producto, 
            cantidad: parsedCantidad, 
            servicio_id: parsedServicioId 
        };

        try {
            // Llama a la función de servicio para crear el registro de tienda
            await createServicioTienda(nuevoServicioTienda);
            alert('Producto de tienda agregado al servicio con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setNombreProducto('');
            setCantidad('');
            
            // Volver a seleccionar el primer servicio después de guardar
            if (servicios.length > 0) {
                setServicioId(servicios[0].id_servicio);
            }
            
            if (onServicioTiendaAdded) {
                onServicioTiendaAdded(); // Función para recargar la lista de servicios de tienda
            }

        } catch (error) {
            console.error("Error al guardar el producto de tienda:", error);
            alert('Error al guardar el producto de tienda. Revise la consola.');
        }
    };

    // Muestra estado de carga
    if (loading) {
        return <h3>Cargando opciones de servicios...</h3>;
    }
    
    // Muestra mensaje si no hay servicios para asignar productos
    if (servicios.length === 0) return <h3>No se puede registrar una venta de tienda: No hay Servicios registrados.</h3>;

    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">🎁</div> 
                <h3>Registrar Venta de Tienda a Servicio</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Nombre del Producto */}
                    <div className="form-group">
                        <label htmlFor="nombre_producto">Nombre del Producto</label>
                        <input type="text" id="nombre_producto" placeholder="Ej. Alimento, Juguete, Correa" value={nombre_producto} onChange={(e) => setNombreProducto(e.target.value)} required />
                    </div>

                    {/* FILA 1: Cantidad */}
                    <div className="form-group">
                        <label htmlFor="cantidad">Cantidad</label>
                        <input type="number" id="cantidad" placeholder="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} required min="1" />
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
                    <button type="submit">Guardar Venta</button>
                </div>
            </form>
        </div>
    );
}

export default ServicioTiendaForm;