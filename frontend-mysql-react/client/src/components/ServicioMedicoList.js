import React, { useState, useEffect } from 'react';
import { getServicioMedico, updateServicioMedico } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function ServicioMedicoList() {
    const [serviciosMedicos, setServiciosMedicos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({});

    // Tipos de servicio médico fijo
    const tiposMedicoDisponibles = [
        'Preventivo', 'Vacunación', 'Quirúrgico', 'Diagnóstico', 
        'Emergencia', 'Especializado', 'General', 'Seguimiento', 'Otros'
    ];

    // Carga de todos los datos necesarios
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Cargar servicios médicos (se espera que esta ruta GET ya no incluya el JOIN ni servicio_id)
            const medicosData = await getServicioMedico();
            
            // 2. Eliminamos la carga de serviciosBase
            setServiciosMedicos(medicosData);
        } catch (err) {
            console.error("No se pudieron cargar los datos:", err);
        } finally {
            setLoading(false);
        }
    };

    // --- FUNCIONES DE ACCIÓN ---

    // Maneja la acción de eliminar (ocultar de la lista)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar el servicio médico con ID ${id}?`)) {
            setServiciosMedicos(prev => prev.filter(sm => sm.id_servicio_medico !== id));
            console.log(`Servicio Médico con ID ${id} ha sido eliminado de la vista local.`);
            if (editingId === id) handleCancelEdit();
        }
    };

    // Inicia el modo de edición
    const handleEdit = (servicioMedico) => {
        setEditingId(servicioMedico.id_servicio_medico);
        setFormData({
            tipo_servicio: servicioMedico.tipo_servicio,
            especificacion: servicioMedico.especificacion,
            // Eliminamos servicio_id
        });
    };

    // Cancela el modo de edición
    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({});
    };

    // Maneja los cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        
        // Eliminamos la lógica de conversión de servicio_id
        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Maneja la actualización
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Ajustamos la validación
            if (!formData.tipo_servicio || !formData.especificacion) {
                console.error('Los campos Tipo y Especificación son obligatorios.');
                return;
            }
            await updateServicioMedico(editingId, formData); 
            console.log(`Servicio Médico con ID ${editingId} actualizado.`);
            
            setEditingId(null);
            setFormData({});
            fetchData(); // Recarga los datos para ver los cambios
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            console.error('Hubo un error al actualizar el servicio médico. Revise la consola.');
        }
    };

    // --- RENDERING ---
    
    // Ajustamos el mensaje de carga
    if (loading) return <p>Cargando lista de servicios médicos...</p>;
    if (serviciosMedicos.length === 0) return <p>No hay servicios médicos registrados.</p>;

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🏥 Servicios Médicos Específicos</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID Médico</th>
                        <th>Tipo</th>
                        <th>Especificación</th>
                        {/* Eliminamos la columna "Servicio Base" */}
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {serviciosMedicos.map(sm => (
                        (sm.id_servicio_medico === editingId) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={sm.id_servicio_medico} className="editing-row">
                                <td>{sm.id_servicio_medico}</td>
                                
                                <td className="compact-select">
                                    <select name="tipo_servicio" value={formData.tipo_servicio || ''} onChange={handleFormChange} required>
                                        <option value="">-- Seleccionar Tipo --</option>
                                        {tiposMedicoDisponibles.map(tipo => (
                                            <option key={tipo} value={tipo}>{tipo}</option>
                                        ))}
                                    </select>
                                </td>
                                
                                <td className="compact-field">
                                    <input type="text" name="especificacion" value={formData.especificacion || ''} onChange={handleFormChange} />
                                </td>
                                
                                {/* Eliminamos el select de servicio_id */}
                                
                                <td className="action-buttons-editing">
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={sm.id_servicio_medico}>
                                <td>{sm.id_servicio_medico}</td> 
                                <td>{sm.tipo_servicio}</td>
                                <td>{sm.especificacion}</td>
                                {/* Eliminamos la celda de nombre_servicio */}
                                <td>
                                    <button onClick={() => handleEdit(sm)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(sm.id_servicio_medico)} className="delete-button">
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

export default ServicioMedicoList;