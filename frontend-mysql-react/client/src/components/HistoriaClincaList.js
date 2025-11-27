import React, { useState, useEffect } from 'react';
import { getHistoriaClinica, updateHistoriaClinica, createHistoriaClinica, getMascotas} from '../services/veterinariaService'; 
import './MascotaList.css'; 

function HistoriaClinicaList() {
    // --- ESTADOS PRINCIPALES ---
    const [historias, setHistorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); 
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newHistoriaData, setNewHistoriaData] = useState({
        mascota_id: '', observaciones: ''
    });

    // --- ESTADOS PARA CATÁLOGOS (Mascotas) ---
    const [mascotas, setMascotas] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);


    // --- 1. Carga de Datos ---
    const fetchHistorias = () => {
        setLoading(true);
        // Usamos la función de servicio que obtiene las historias clínicas
        getHistoriaClinica() 
            .then(data => {
                setHistorias(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de historias clínicas:", err);
                setError("No se pudieron cargar las historias clínicas.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos (Mascotas)
    useEffect(() => {
        async function loadData() {
            fetchHistorias(); 
            
            try {
                // getMascotas debe traer { id_mascota, nombre, ... }
                const mascotasData = await getMascotas(); 
                setMascotas(mascotasData);
            } catch (error) {
                console.error("Error al cargar las mascotas:", error);
                setError("Fallo al cargar el catálogo de mascotas.");
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar la Historia Clínica con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setHistorias(prevHistorias => prevHistorias.filter(h => h.id_historiaClinica !== id));
            alert(`Historia Clínica con ID ${id} eliminada de la vista local.`);
        }
    };

    // Manejar la activación del modo Edición
    const handleEdit = (historia) => {
        setIsCreating(false); 
        setEditingId(historia.id_historiaClinica);
        
        // Inicializa formData con los datos y convierte el ID a string para el select
        setFormData({
            ...historia,
            mascota_id: String(historia.mascota_id) || '' 
        });
    };

    // Manejar cambios en el formulario de edición/creación
    const handleFormChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    const handleNewDataChange = (e) => {
        setNewHistoriaData({
            ...newHistoriaData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { mascota_id, observaciones } = formData;
        
        if (!mascota_id || !observaciones) {
            alert('Error: Selecciona una mascota y proporciona observaciones.');
            return; 
        }
        
        const dataToSend = {
            mascota_id: parseInt(mascota_id, 10), // Aseguramos que sea número
            observaciones
        };

        try {
            // Usamos la función de servicio que actualiza la historia clínica
            await updateHistoriaClinica(editingId, dataToSend);
            alert(`Historia Clínica con ID ${editingId} actualizada con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchHistorias(); 
        } catch (error) {
            alert('Hubo un error al actualizar la historia clínica. Revisa la consola.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { mascota_id, observaciones } = newHistoriaData;

        if (!mascota_id || !observaciones) {
            alert('Error: Selecciona una mascota y proporciona observaciones.');
            return;
        }

        const dataToCreate = {
            mascota_id: parseInt(mascota_id, 10), // Aseguramos que sea número
            observaciones
        };

        try {
            // Usamos la función de servicio que crea la historia clínica
            await createHistoriaClinica(dataToCreate);
            alert(`Historia Clínica creada con éxito.`);
            
            setIsCreating(false);
            setNewHistoriaData({ mascota_id: '', observaciones: '' });
            fetchHistorias(); 
        } catch (error) {
            alert('Hubo un error al crear la historia clínica. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        setNewHistoriaData({ mascota_id: '', observaciones: '' });
    };

    // --- 3. Renderizado ---

    if (loading || loadingCatalogs) return <h3>Cargando datos de historias clínicas y mascotas... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    if (mascotas.length === 0) {
        return <h3>Advertencia: No se pudo cargar el catálogo de Mascotas. No se puede crear ni editar historias clínicas.</h3>;
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>📝 Gestión de Historias Clínicas</h2>
                {/* <button onClick={() => setIsCreating(true)} disabled={editingId !== null}>
                    ➕ Agregar Nueva Historia Clínica
                </button> */}
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nueva Historia Clínica</h3>
                    
                    <select name="mascota_id" value={newHistoriaData.mascota_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Mascota --</option>
                        {mascotas.map(m => (
                            <option key={m.id_mascota} value={m.id_mascota}>{m.nombre}</option> 
                        ))}
                    </select>

                    <textarea name="observaciones" value={newHistoriaData.observaciones} onChange={handleNewDataChange} placeholder="Observaciones, historial de vacunas, diagnósticos..." required />

                    <button type="submit">Guardar Historia</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID Historia</th>
                        <th>Mascota</th>
                        <th>Observaciones</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {historias.length === 0 ? (
                         <tr><td colSpan="4">No hay historias clínicas registradas.</td></tr>
                    ) : (
                        historias.map(historia => (
                            (historia.id_historiaClinica === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={historia.id_historiaClinica} className="editing-row">
                                    <td>{historia.id_historiaClinica}</td>
                                    
                                    {/* Dropdown Mascota */}
                                    <td className="compact-select">
                                        <select name="mascota_id" value={formData.mascota_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Seleccionar Mascota --</option>
                                            {mascotas.map(m => (
                                                <option key={m.id_mascota} value={m.id_mascota}>{m.nombre}</option>
                                            ))}
                                        </select>
                                    </td>
                                    
                                    <td>
                                        <textarea name="observaciones" value={formData.observaciones || ''} onChange={handleFormChange} required />
                                    </td>
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={historia.id_historiaClinica}>
                                    <td>{historia.id_historiaClinica}</td> 
                                    {/* Muestra el nombre_mascota traído del backend */}
                                    <td>{historia.nombre_mascota || 'N/A'}</td> 
                                    <td className="text-left-long">{historia.observaciones}</td> 
                                    
                                    <td>
                                        <button onClick={() => handleEdit(historia)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(historia.id_historiaClinica)}>
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            )
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default HistoriaClinicaList;