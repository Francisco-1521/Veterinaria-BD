import React, { useState, useEffect } from 'react';
import { getPrescripcion, updatePrescripcion, createPrescripcion, getRolEmpleado, getMedicamento, getMascotas } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function PrescripcionList() {
    // --- ESTADOS PRINCIPALES ---
    const [prescripciones, setPrescripciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); 
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newPrescripcionData, setNewPrescripcionData] = useState({
        indicaciones: '', rol_empleado_id: '', medicamento_id: '', mascota_id: ''
    });

    // --- ESTADOS PARA CATÁLOGOS ---
    const [empleados, setEmpleados] = useState([]);
    const [medicamentos, setMedicamentos] = useState([]);
    const [mascotas, setMascotas] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);


    // --- 1. Carga de Datos y Catálogos ---
    const fetchPrescripciones = () => {
        setLoading(true);
        getPrescripcion() 
            .then(data => {
                setPrescripciones(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de prescripciones:", err);
                setError("No se pudieron cargar las prescripciones.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos
    useEffect(() => {
        async function loadData() {
            fetchPrescripciones(); 
            
            try {
                // Carga de catálogos
                const [empleadosData, medicamentosData, mascotasData] = await Promise.all([
                    getRolEmpleado(), 
                    getMedicamento(), 
                    getMascotas()
                ]);

                setEmpleados(empleadosData);
                setMedicamentos(medicamentosData);
                setMascotas(mascotasData);

            } catch (error) {
                console.error("Error al cargar los catálogos:", error);
                setError("Fallo al cargar uno o más catálogos (empleados, mascotas, medicamentos).");
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);

    // --- 2. Funciones de Edición y Creación ---

    // Manejar la activación del modo Edición
    const handleEdit = (prescripcion) => {
        setIsCreating(false); 
        setEditingId(prescripcion.id_prescripcion);
        
        // Inicializa formData con los IDs convertidos a String para el select
        setFormData({
            ...prescripcion,
            rol_empleado_id: String(prescripcion.rol_empleado_id) || '', 
            medicamento_id: String(prescripcion.medicamento_id) || '',
            mascota_id: String(prescripcion.mascota_id) || ''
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
        setNewPrescripcionData({
            ...newPrescripcionData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { indicaciones, rol_empleado_id, medicamento_id, mascota_id } = formData;
        
        if (!indicaciones || !rol_empleado_id || !medicamento_id || !mascota_id) {
            alert('Error: Todos los campos son obligatorios.');
            return; 
        }
        
        const dataToSend = {
            indicaciones,
            rol_empleado_id: parseInt(rol_empleado_id, 10), 
            medicamento_id: parseInt(medicamento_id, 10),
            mascota_id: parseInt(mascota_id, 10)
        };

        try {
            await updatePrescripcion(editingId, dataToSend);
            alert(`Prescripción con ID ${editingId} actualizada con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchPrescripciones(); 
        } catch (error) {
            console.error("Error en la actualización:", error);
            const errorMessage = error.response?.data?.message || error.response?.data?.Error || 'Hubo un error desconocido al actualizar la prescripción.';
            alert(`Error al actualizar: ${errorMessage}`);
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { indicaciones, rol_empleado_id, medicamento_id, mascota_id } = newPrescripcionData;

        if (!indicaciones || !rol_empleado_id || !medicamento_id || !mascota_id) {
            alert('Error: Todos los campos son obligatorios.');
            return;
        }

        const dataToCreate = {
            indicaciones,
            rol_empleado_id: parseInt(rol_empleado_id, 10), 
            medicamento_id: parseInt(medicamento_id, 10),
            mascota_id: parseInt(mascota_id, 10)
        };

        try {
            await createPrescripcion(dataToCreate);
            alert(`Prescripción creada con éxito.`);
            
            setIsCreating(false);
            setNewPrescripcionData({ indicaciones: '', rol_empleado_id: '', medicamento_id: '', mascota_id: '' });
            fetchPrescripciones(); 
        } catch (error) {
            alert('Hubo un error al crear la prescripción. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        setNewPrescripcionData({ indicaciones: '', rol_empleado_id: '', medicamento_id: '', mascota_id: '' });
    };
    
    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar la Prescripción con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setPrescripciones(prevPrescripciones => prevPrescripciones.filter(p => p.id_prescripcion !== id));
            alert(`Prescripción con ID ${id} eliminada de la vista local.`);
        }
    };

    // --- 3. Renderizado ---

    if (loading || loadingCatalogs) return <h3>Cargando datos y catálogos (empleados, medicamentos, mascotas)... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    const canCreateOrEdit = empleados.length > 0 && medicamentos.length > 0 && mascotas.length > 0;

    if (!canCreateOrEdit) {
        return (
            <div className='list-container'>
                <h2>💊 Gestión de Prescripciones</h2>
                <p className="error-message">
                    Advertencia: No se pueden cargar o crear prescripciones porque faltan catálogos (Empleado, Medicamento, o Mascota). 
                    Asegúrate de que `getEmpleados`, `getMedicamento` y `getMascotas` devuelvan datos válidos.
                </p>
            </div>
        );
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>💊 Gestión de Prescripciones</h2>
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nueva Prescripción</h3>
                    
                    {/* Seleccionar Empleado */}
                    <select name="rol_empleado_id" value={newPrescripcionData.rol_empleado_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Empleado (Veterinario) --</option>
                        {empleados.map(e => (
                            <option key={e.id_empleado} value={e.id_empleado}>{e.nombre}</option> 
                        ))}
                    </select>

                    {/* Seleccionar Mascota */}
                    <select name="mascota_id" value={newPrescripcionData.mascota_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Mascota --</option>
                        {mascotas.map(m => (
                            <option key={m.id_mascota} value={m.id_mascota}>{m.nombre}</option> 
                        ))}
                    </select>

                    {/* Seleccionar Medicamento */}
                    <select name="medicamento_id" value={newPrescripcionData.medicamento_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Medicamento --</option>
                        {medicamentos.map(med => (
                            // Asumo que la tabla medicamento tiene id_medicamento y nombre
                            <option key={med.id_medicamento} value={med.id_medicamento}>{med.nombre}</option> 
                        ))}
                    </select>

                    <textarea name="indicaciones" value={newPrescripcionData.indicaciones} onChange={handleNewDataChange} placeholder="Indicaciones de dosis (Ej: Tomar 1 tableta c/12h por 7 días)" required />

                    <button type="submit">Guardar Prescripción</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Mascota</th>
                        <th>Medicamento</th>
                        <th>Indicaciones</th>
                        <th>Veterinario</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {prescripciones.length === 0 ? (
                         <tr><td colSpan="6">No hay prescripciones registradas.</td></tr>
                    ) : (
                        prescripciones.map(p => (
                            (p.id_prescripcion === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={p.id_prescripcion} className="editing-row">
                                    <td>{p.id_prescripcion}</td>
                                    
                                    {/* Selector de Mascota */}
                                    <td>
                                        <select name="mascota_id" value={formData.mascota_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Mascota --</option>
                                            {mascotas.map(m => (
                                                <option key={m.id_mascota} value={m.id_mascota}>{m.nombre}</option>
                                            ))}
                                        </select>
                                    </td>
                                    
                                    {/* Selector de Medicamento */}
                                    <td>
                                        <select name="medicamento_id" value={formData.medicamento_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Medicamento --</option>
                                            {medicamentos.map(med => (
                                                <option key={med.id_medicamento} value={med.id_medicamento}>{med.nombre}</option>
                                            ))}
                                        </select>
                                    </td>

                                    <td>
                                        <textarea name="indicaciones" value={formData.indicaciones || ''} onChange={handleFormChange} required />
                                    </td>

                                    {/* Selector de Empleado */}
                                    <td>
                                        <select name="rol_empleado_id" value={formData.rol_empleado_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Empleado --</option>
                                            {empleados.map(e => (
                                                <option key={e.id_empleado} value={e.id_empleado}>{e.nombre}</option>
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
                                <tr key={p.id_prescripcion}>
                                    <td>{p.id_prescripcion}</td> 
                                    {/* Campos de texto obtenidos del JOIN */}
                                    <td>{p.nombre_mascota || 'N/A'}</td> 
                                    <td>{p.nombre_medicamento || 'N/A'}</td> 
                                    <td className="text-left-long">{p.indicaciones}</td> 
                                    <td>{p.nombre_empleado || 'N/A'}</td>
                                    
                                    <td>
                                        <button onClick={() => handleEdit(p)}>
                                            Editar
                                        </button>
                                        <button onClick={() => handleDelete(p.id_prescripcion)}>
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

export default PrescripcionList;