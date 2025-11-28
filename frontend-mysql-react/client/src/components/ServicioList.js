import React, { useState, useEffect } from 'react';
import { getServicio, updateServicio } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function ServicioList() {
    const [servicios, setServicios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingServicioId, setEditingServicioId] = useState(null);
    const [formData, setFormData] = useState({});

    // Lista de tipos de servicio fijos para usar en el select
    const tiposDisponibles = ['Médico', 'Estética', 'Tienda', 'Consulta', 'Otros'];
    
    // 1. Función para cargar o recargar los datos
    const fetchServicios = () => {
        setLoading(true);
        getServicio()
            .then(data => {
                const processedData = data.map(servicio => ({
                    ...servicio,
                    // Convertimos el precio a número
                    precio: parseFloat(servicio.precio) 
                }));
                setServicios(processedData);
                setLoading(false);
            })
            .catch(err => {
                console.error("No se pudieron cargar los servicios:", err);
                setLoading(false);
            });
    };

    // Carga inicial de datos
    useEffect(() => {
        fetchServicios();
    }, []);

    // 2. FUNCIÓN DE ELIMINACIÓN SIMULADA (SOLO FRONTTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar el servicio con ID ${id} de esta lista? (NO se eliminará de la base de datos)`)) {
            
            // Filtra la lista actual de servicios
            setServicios(prevServicios => {
                return prevServicios.filter(servicio => servicio.id_servicio !== id);
            });
            
            // NOTA: Usar custom modal UI en lugar de alert
            console.log(`Servicio con ID ${id} ha sido eliminado de la vista local.`);
            
            // Cancela la edición si estaba editando este servicio
            if (editingServicioId === id) {
                handleCancelEdit();
            }
        }
    };

    // --- FUNCIONES DE EDICIÓN ---
    
    // Inicia el modo de edición
    const handleEdit = (servicio) => {
        setEditingServicioId(servicio.id_servicio);
        setFormData({
            // Mantenemos el ID de empleado para enviarlo de vuelta en el PUT
            rolEmpleado_id: servicio.rolEmpleado_id, 
            tipo: servicio.tipo,
            nombre: servicio.nombre,
            // Aseguramos que precio sea un número para el formulario
            precio: servicio.precio ? Number(servicio.precio) : 0, 
        });
    };

    // Maneja el cambio en el input/select del formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        let processedValue = value;

        // Para campos numéricos (precio y ID de empleado), intentamos convertir a Float o Integer
        if (name === 'precio') {
            // Permite el uso de puntos decimales para el precio
            processedValue = value === '' ? '' : parseFloat(value); 
        } else if (name === 'rolEmpleado_id') {
            // Intenta convertir el ID de empleado a entero
            processedValue = value === '' ? '' : parseInt(value, 10);
        }

        setFormData({
            ...formData,
            [name]: processedValue
        });
    };

    // Maneja el guardado de la edición
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Validación simple
            if (!formData.nombre || !formData.tipo || !formData.precio || !formData.rolEmpleado_id) {
                // NOTA: Usar custom modal UI en lugar de alert
                console.error('Todos los campos son obligatorios.');
                return;
            }
            if (isNaN(formData.precio) || formData.precio <= 0) {
                 // NOTA: Usar custom modal UI en lugar de alert
                console.error('El precio debe ser un número positivo.');
                return;
            }
             if (isNaN(formData.rolEmpleado_id) || formData.rolEmpleado_id <= 0) {
                 // NOTA: Usar custom modal UI en lugar de alert
                console.error('El ID de Empleado debe ser un número entero positivo.');
                return;
            }

            // Asumiendo que updateServicio(id, data) existe en tu servicio
            await updateServicio(editingServicioId, formData); 
            // NOTA: Usar custom modal UI en lugar de alert
            console.log(`Servicio con ID ${editingServicioId} actualizado.`);
            
            // Finaliza la edición y recarga la lista
            setEditingServicioId(null);
            setFormData({});
            fetchServicios(); // Recarga los datos actualizados
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
             // NOTA: Usar custom modal UI en lugar de alert
            console.error('Hubo un error al actualizar el servicio. Revise la consola.');
        }
    };
    
    // Cancela el modo de edición
    const handleCancelEdit = () => {
        setEditingServicioId(null);
        setFormData({});
    };

    // --- RENDERING ---
    
    // Quitamos la dependencia de 'empleadosMap'
    if (loading) return <p>Cargando lista de servicios...</p>;
    if (servicios.length === 0) return <p>No hay servicios registrados.</p>;

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🛒 Catálogo de Servicios</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Empleado Responsable</th> {/* Columna actualizada */}
                        <th>Tipo</th>
                        <th>Nombre</th>
                        <th>Precio (MXN)</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {servicios.map(servicio => (
                        (servicio.id_servicio === editingServicioId) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={servicio.id_servicio} className="editing-row">
                                <td>{servicio.id_servicio}</td>
                                <td className="compact-field">
                                    {/* Muestra el ID para editar, con una nota que indica el empleado */}
                                    <input 
                                        type="number" 
                                        name="rolEmpleado_id" 
                                        value={formData.rolEmpleado_id === null || formData.rolEmpleado_id === undefined ? '' : formData.rolEmpleado_id} 
                                        onChange={handleFormChange} 
                                        placeholder="ID Empleado"
                                        min="1"
                                        title={`ID actual del empleado: ${servicio.nombre_empleado || 'Desconocido'}`}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">ID actual: {servicio.rolEmpleado_id}</p>
                                </td>
                                
                                <td className="compact-select">
                                    <select name="tipo" value={formData.tipo || ''} onChange={handleFormChange} required>
                                        <option value="">-- Seleccionar Tipo --</option>
                                        {tiposDisponibles.map(tipo => (
                                            <option key={tipo} value={tipo}>{tipo}</option>
                                        ))}
                                    </select>
                                </td>
                                
                                <td className="compact-field">
                                    <input type="text" name="nombre" value={formData.nombre || ''} onChange={handleFormChange} />
                                </td>
                                <td className="compact-field">
                                    <input 
                                        type="number" 
                                        name="precio" 
                                        value={formData.precio === null || formData.precio === undefined ? '' : formData.precio} 
                                        onChange={handleFormChange} 
                                        step="0.01" 
                                        min="0"
                                    />
                                </td>
                                
                                <td className="action-buttons-editing">
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={servicio.id_servicio}>
                                <td>{servicio.id_servicio}</td> 
                                {/* Muestra el nombre y apellido proveniente del JOIN */}
                                <td>
                                    {servicio.nombre_empleado && servicio.apellido_empleado
                                        ? `${servicio.nombre_empleado} ${servicio.apellido_empleado}`
                                        : `ID: ${servicio.rolEmpleado_id} (No encontrado)`
                                    }
                                </td>
                                <td>{servicio.tipo}</td>
                                <td>{servicio.nombre}</td>
                                <td>
                                    {/* CORRECCIÓN: Usamos Number() para asegurar que es un número antes de toFixed. */}
                                    ${servicio.precio !== null && servicio.precio !== undefined 
                                        ? Number(servicio.precio).toFixed(2) 
                                        : 'N/A'}
                                </td>
                                <td>
                                    <button onClick={() => handleEdit(servicio)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(servicio.id_servicio)} className="delete-button">
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        )
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default ServicioList;