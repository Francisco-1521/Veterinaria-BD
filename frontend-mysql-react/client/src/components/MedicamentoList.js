import React, { useState, useEffect } from 'react';
import { getMedicamento, updateMedicamento, createMedicamento } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function MedicamentoList() {
    // --- ESTADOS PRINCIPALES ---
    const [medicamentos, setMedicamentos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); 
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newMedicamentoData, setNewMedicamentoData] = useState({
        nombre: '', presentacion: '', dosis: ''
    });


    // --- 1. Carga de Datos ---
    const fetchMedicamentos = () => {
        setLoading(true);
        getMedicamento() 
            .then(data => {
                setMedicamentos(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de medicamentos:", err);
                setError("No se pudieron cargar los medicamentos.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos
    useEffect(() => {
        fetchMedicamentos(); 
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar el Medicamento con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setMedicamentos(prevMedicamentos => prevMedicamentos.filter(m => m.id_medicamento !== id));
            alert(`Medicamento con ID ${id} eliminado de la vista local.`);
        }
    };

    // Manejar la activación del modo Edición
    const handleEdit = (medicamento) => {
        setIsCreating(false); 
        setEditingId(medicamento.id_medicamento);
        
        // Inicializa formData con los datos
        setFormData({
            ...medicamento,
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
        setNewMedicamentoData({
            ...newMedicamentoData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { nombre, presentacion, dosis } = formData;
        
        if (!nombre || !presentacion || !dosis) {
            alert('Error: Todos los campos son obligatorios.');
            return; 
        }
        
        const dataToSend = {
            nombre,
            presentacion,
            dosis
        };

        try {
            await updateMedicamento(editingId, dataToSend);
            alert(`Medicamento con ID ${editingId} actualizado con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchMedicamentos(); // Recargar datos para ver el cambio
        } catch (error) {
            alert('Hubo un error al actualizar el medicamento. Revisa la consola.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { nombre, presentacion, dosis } = newMedicamentoData;

        if (!nombre || !presentacion || !dosis) {
            alert('Error: Todos los campos son obligatorios.');
            return;
        }

        const dataToCreate = {
            nombre,
            presentacion,
            dosis
        };

        try {
            await createMedicamento(dataToCreate);
            alert(`Medicamento "${nombre}" creado con éxito.`);
            
            setIsCreating(false);
            setNewMedicamentoData({ nombre: '', presentacion: '', dosis: '' });
            fetchMedicamentos(); 
        } catch (error) {
            alert('Hubo un error al crear el medicamento. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        setNewMedicamentoData({ nombre: '', presentacion: '', dosis: '' });
    };

    // --- 3. Renderizado ---

    if (loading) return <h3>Cargando listado de medicamentos... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>💊 Gestión de Medicamentos</h2>
                {/* <button onClick={() => setIsCreating(true)} disabled={editingId !== null}>
                    ➕ Agregar Nuevo Medicamento
                </button> */}
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nuevo Medicamento</h3>
                    
                    <input name="nombre" value={newMedicamentoData.nombre} onChange={handleNewDataChange} placeholder="Nombre del medicamento" required />
                    <input name="presentacion" value={newMedicamentoData.presentacion} onChange={handleNewDataChange} placeholder="Presentación (Ej: Tabletas, Solución)" required />
                    <input name="dosis" value={newMedicamentoData.dosis} onChange={handleNewDataChange} placeholder="Dosis (Ej: 250mg, 1.5mg/ml)" required />

                    <button type="submit">Guardar Medicamento</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Presentación</th>
                        <th>Dosis</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {medicamentos.length === 0 ? (
                         <tr><td colSpan="5">No hay medicamentos registrados.</td></tr>
                    ) : (
                        medicamentos.map(medicamento => (
                            (medicamento.id_medicamento === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={medicamento.id_medicamento} className="editing-row">
                                    <td>{medicamento.id_medicamento}</td>
                                    
                                    <td><input name="nombre" value={formData.nombre || ''} onChange={handleFormChange} required /></td>
                                    <td><input name="presentacion" value={formData.presentacion || ''} onChange={handleFormChange} required /></td>
                                    <td><input name="dosis" value={formData.dosis || ''} onChange={handleFormChange} required /></td>
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={medicamento.id_medicamento}>
                                    <td>{medicamento.id_medicamento}</td> 
                                    <td>{medicamento.nombre}</td> 
                                    <td>{medicamento.presentacion}</td> 
                                    <td>{medicamento.dosis}</td> 
                                    
                                    <td>
                                        <button onClick={() => handleEdit(medicamento)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(medicamento.id_medicamento)}>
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

export default MedicamentoList;