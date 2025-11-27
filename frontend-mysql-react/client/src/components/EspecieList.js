import React, { useState, useEffect } from 'react';
import { getEspecies, updateEspecie, createEspecie, getRaza } from '../services/veterinariaService'; 
import './MascotaList.css'; // Usamos el mismo estilo

function EspecieList() {
    // --- ESTADOS PRINCIPALES ---
    const [especies, setEspecies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); 
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newEspecieData, setNewEspecieData] = useState({
        raza_id: '', tipoEspecie: ''
    });

    // --- ESTADOS PARA CATÁLOGOS (Razas) ---
    const [razas, setRazas] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);


    // --- 1. Carga de Datos ---
    const fetchEspecies = () => {
        setLoading(true);
        getEspecies() 
            .then(data => {
                setEspecies(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de especies:", err);
                setError("No se pudieron cargar las especies.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos (Razas)
    useEffect(() => {
        async function loadData() {
            fetchEspecies(); 
            
            try {
                // getRaza debe traer { id_raza, tipoRaza }
                const razasData = await getRaza(); 
                setRazas(razasData);
            } catch (error) {
                console.error("Error al cargar las razas:", error);
                setError("Fallo al cargar el catálogo de razas.");
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar la Especie con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setEspecies(prevEspecies => prevEspecies.filter(e => e.id_especie !== id));
            alert(`Especie con ID ${id} eliminada de la vista local.`);
        }
    };

    // Manejar la activación del modo Edición
    const handleEdit = (especie) => {
        setIsCreating(false); 
        setEditingId(especie.id_especie);
        
        // Inicializa formData con los datos y convierte el ID a string para el select
        setFormData({
            ...especie,
            raza_id: String(especie.raza_id) || '' 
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
        setNewEspecieData({
            ...newEspecieData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { raza_id, tipoEspecie } = formData;
        
        if (!raza_id || !tipoEspecie) {
            alert('Error: Selecciona una raza y proporciona un tipo de especie.');
            return; 
        }
        
        const dataToSend = {
            raza_id: parseInt(raza_id, 10), // Aseguramos que sea número
            tipoEspecie
        };

        try {
            await updateEspecie(editingId, dataToSend);
            alert(`Especie con ID ${editingId} actualizada con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchEspecies(); 
        } catch (error) {
            alert('Hubo un error al actualizar la especie. Revisa la consola.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { raza_id, tipoEspecie } = newEspecieData;

        if (!raza_id || !tipoEspecie) {
            alert('Error: Selecciona una raza y proporciona un tipo de especie.');
            return;
        }

        const dataToCreate = {
            raza_id: parseInt(raza_id, 10), // Aseguramos que sea número
            tipoEspecie
        };

        try {
            await createEspecie(dataToCreate);
            alert(`Especie "${tipoEspecie}" creada con éxito.`);
            
            setIsCreating(false);
            setNewEspecieData({ raza_id: '', tipoEspecie: '' });
            fetchEspecies(); 
        } catch (error) {
            alert('Hubo un error al crear la especie. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        setNewEspecieData({ raza_id: '', tipoEspecie: '' });
    };

    // --- 3. Renderizado ---

    if (loading || loadingCatalogs) return <h3>Cargando datos de especies y razas... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    if (razas.length === 0) {
        // La creación/edición de especies depende de la existencia de razas
        return <h3>Advertencia: No se pudo cargar el catálogo de Razas. No se puede crear ni editar especies.</h3>;
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🐶🐱 Gestión de Especies y Razas</h2>
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nueva Especie</h3>
                    
                    <select name="raza_id" value={newEspecieData.raza_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Raza --</option>
                        {razas.map(r => (
                            // Asumo que el ID de la tabla de razas es id_raza y el nombre es tipoRaza
                            <option key={r.id_raza} value={r.id_raza}>{r.tipoRaza}</option> 
                        ))}
                    </select>

                    <input name="tipoEspecie" value={newEspecieData.tipoEspecie} onChange={handleNewDataChange} placeholder="Tipo de Especie (Ej: Canino)" required />

                    <button type="submit">Guardar Especie</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID Especie</th>
                        <th>Tipo Especie</th>
                        <th>Raza Asignada</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {especies.length === 0 ? (
                         <tr><td colSpan="4">No hay especies registradas.</td></tr>
                    ) : (
                        especies.map(especie => (
                            (especie.id_especie === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={especie.id_especie} className="editing-row">
                                    <td>{especie.id_especie}</td>
                                    
                                    <td><input name="tipoEspecie" value={formData.tipoEspecie || ''} onChange={handleFormChange} required /></td>

                                    {/* Dropdown Raza */}
                                    <td className="compact-select">
                                        <select name="raza_id" value={formData.raza_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Seleccionar Raza --</option>
                                            {razas.map(r => (
                                                <option key={r.id_raza} value={r.id_raza}>{r.tipoRaza}</option>
                                            ))}
                                        </select>
                                    </td>
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={especie.id_especie}>
                                    <td>{especie.id_especie}</td> 
                                    <td>{especie.tipoEspecie}</td>
                                    {/* Muestra el nombre_raza traído del backend */}
                                    <td>{especie.nombre_raza || 'N/A'}</td> 
                                    
                                    <td>
                                        <button onClick={() => handleEdit(especie)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(especie.id_especie)}>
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

export default EspecieList;