import React, { useState, useEffect } from 'react';
import { 
    getCitas, 
    updateCita, 
    getClientes, 
    getMascotas, 
    getServicioMedico 
} from '../services/veterinariaService'; 
import './MascotaList.css'; 

function CitaList() {
    const [citas, setCitas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // ESTADOS para Edición
    const [editingCita, setEditingCita] = useState(null);
    const [formData, setFormData] = useState({});
    
    // ESTADOS para Catálogos de Edición
    const [clientes, setClientes] = useState([]);
    const [mascotas, setMascotas] = useState([]);
    const [serviciosMedicos, setServiciosMedicos] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);

    // --- Carga de Datos ---
    const fetchCitas = () => {
        setLoading(true);
        // getCitas DEBE devolver los IDs (mascota_id, cliente_id, servicio_medico_id)
        // para que la edición funcione correctamente.
        getCitas() 
            .then(data => {
                setCitas(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de citas/atenciones:", err);
                setError("No se pudieron cargar las atenciones médicas.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos
    useEffect(() => {
        async function loadData() {
            fetchCitas(); 
            
            try {
                const [clientesData, mascotasData, serviciosMedicosData] = await Promise.all([
                    getClientes(),
                    getMascotas(),
                    getServicioMedico()
                ]);
                setClientes(clientesData);
                setMascotas(mascotasData);
                setServiciosMedicos(serviciosMedicosData);
            } catch (error) {
                console.error("Error al cargar los catálogos:", error);
                setError("Fallo al cargar la lista de clientes, mascotas o servicios.");
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);
    
    // FUNCIÓN AÑADIDA PARA RESOLVER EL ERROR 'handleDelete' is not defined
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar la Cita/Atención con ID ${id} de esta lista? (Eliminación local)`)) {
            // Filtra la lista para excluir la cita con el ID dado
            setCitas(prevCitas => prevCitas.filter(cita => cita.id_cita !== id));
            alert(`Cita con ID ${id} eliminada de la vista local.`);
        }
    };
    // FIN: FUNCIÓN AÑADIDA

    // Manejar la activación del modo Edición
    const handleEdit = (cita) => {
        setEditingCita(cita.id_cita);
        
        setFormData({
            ...cita,
            // Convertimos el número a String para que el <select> lo reconozca
            cliente_id: String(cita.cliente_id) || '', 
            mascota_id: String(cita.mascota_id) || '',
            servicio_medico_id: String(cita.servicio_medico_id) || '',
            // Formatea la fecha y hora
            fecha: cita.fecha ? cita.fecha.split('T')[0] : '', 
            hora: cita.hora || '' 
        });
    };

    // Manejar cambios en el formulario de edición
    const handleFormChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        // --- VALIDACIÓN Y CONVERSIÓN ---
        const clienteId = parseInt(formData.cliente_id, 10);
        const mascotaId = parseInt(formData.mascota_id, 10);
        const servicioId = parseInt(formData.servicio_medico_id, 10);
        
        if (isNaN(clienteId) || isNaN(mascotaId) || isNaN(servicioId)) {
            alert('Error: Por favor, selecciona un Cliente, una Mascota y un Servicio Médico válidos.');
            return; 
        }

        try {
            const updatedData = {
                cliente_id: clienteId,
                mascota_id: mascotaId,
                servicio_medico_id: servicioId,
                fecha: formData.fecha, 
                hora: formData.hora
            };
            
            await updateCita(editingCita, updatedData);
            alert(`Cita con ID ${editingCita} actualizada con éxito.`);
            
            setEditingCita(null);
            setFormData({});
            fetchCitas(); 
        } catch (error) {
            console.error('Detalles del error de actualización de cita:', error); 
            alert('Hubo un error al actualizar la cita. Revisa la consola y el backend.'); 
        }
    };
    
    // Cancelar edición
    const handleCancelEdit = () => {
        setEditingCita(null);
        setFormData({});
    };

    // --- Renderizado ---

    if (loading || loadingCatalogs) return <h3>Cargando datos de citas y catálogos... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    if (citas.length === 0) return <h3>No hay atenciones médicas registradas.</h3>;
    
    if (clientes.length === 0 || mascotas.length === 0 || serviciosMedicos.length === 0) {
        return <h3>Advertencia: Faltan datos de catálogos (Clientes/Mascotas/Servicios).</h3>;
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🏥 Historial de Citas/Atenciones Médicas</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Fecha y Hora</th> 
                        <th>Mascota</th>
                        <th>Cliente</th>
                        <th>Servicio Médico (Tipo)</th>
                        <th>Detalle Servicio</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {citas.map(cita => (
                        (cita.id_cita === editingCita) ? (
                            // --- FILA DE EDICIÓN ---
                            <tr key={cita.id_cita} className="editing-row">
                                <td>{cita.id_cita}</td>
                                
                                {/* Campos combinados Fecha y Hora */}
                                <td className="compact-field date-time-group">
                                    <input type="date" name="fecha" value={formData.fecha || ''} onChange={handleFormChange} required />
                                    <input type="time" name="hora" value={formData.hora || ''} onChange={handleFormChange} required />
                                </td>
                                
                                {/* Dropdown Mascota (FK) */}
                                <td className="compact-select">
                                    <select name="mascota_id" value={formData.mascota_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Mascota --</option>
                                        {mascotas.map(m => (<option key={m.id_mascota} value={m.id_mascota}>{m.nombre}</option>))}
                                    </select>
                                </td>
                                
                                {/* Dropdown Cliente (FK) */}
                                <td className="compact-select">
                                    <select name="cliente_id" value={formData.cliente_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Cliente --</option>
                                        {clientes.map(c => (<option key={c.id_cliente} value={c.id_cliente}>{c.nombre}</option>))}
                                    </select>
                                </td>
                                
                                {/* Dropdown Servicio Médico (FK - CRÍTICO) */}
                                <td className="compact-select" colSpan="2">
                                    <select name="servicio_medico_id" value={formData.servicio_medico_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Servicio --</option>
                                        {serviciosMedicos.map(sm => (
                                            <option key={sm.id_servicio_medico} value={sm.id_servicio_medico}>
                                                {sm.tipo_servicio}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                
                                <td className="action-buttons-editing">
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={cita.id_cita}>
                                <td>{cita.id_cita}</td> 
                                <td>{cita.fecha ? cita.fecha.split('T')[0] : 'N/A'} **{cita.hora || 'N/A'}**</td> 
                                
                                <td>{cita.nombre_mascota || 'N/A'}</td>
                                <td>{cita.nombre_cliente || 'N/A'}</td>
                                <td>{cita.tipo_servicio || 'N/A'}</td>
                                <td>{cita.especificacion || 'N/A'}</td> 
                                
                                <td>
                                    <button onClick={() => handleEdit(cita)}>
                                        Editar
                                    </button>
                                    {/* Botón de eliminación suave */}
                                    <button onClick={() => handleDelete(cita.id_cita)}>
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

export default CitaList;