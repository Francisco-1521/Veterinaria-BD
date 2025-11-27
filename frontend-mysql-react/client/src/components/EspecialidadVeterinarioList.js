import React, { useState, useEffect } from 'react';
import { getEspecialidadVeterinario, updateEspecialidadVeterinario, createEspecialidadVeterinario, getRolEmpleado } from '../services/veterinariaService'; 
import './MascotaList.css'; // Usamos el mismo estilo

function EspecialidadVeterinarioList() {
    // --- ESTADOS PRINCIPALES ---
    const [especialidades, setEspecialidades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); 
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newEspecialidadData, setNewEspecialidadData] = useState({
        rol_empleado_id: '', especialidad: '', cedula_profesional: ''
    });

    // --- ESTADOS PARA CATÁLOGOS (Empleados) ---
    const [empleados, setEmpleados] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);


    // --- 1. Carga de Datos ---
    const fetchEspecialidades = () => {
        setLoading(true);
        getEspecialidadVeterinario() 
            .then(data => {
                setEspecialidades(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de especialidades:", err);
                setError("No se pudieron cargar las especialidades.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos (empleados)
    useEffect(() => {
        async function loadData() {
            fetchEspecialidades(); 
            
            try {
                // Suponemos que getRolesEmpleado trae { id_rol_empleado, nombre }
                const rolesData = await getRolEmpleado(); 
                setEmpleados(rolesData);
            } catch (error) {
                console.error("Error al cargar los empleados:", error);
                setError("Fallo al cargar la lista de empleados.");
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar la Especialidad con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setEspecialidades(prevEspecialidades => prevEspecialidades.filter(e => e.id_especialidad !== id));
            alert(`Especialidad con ID ${id} eliminada de la vista local.`);
        }
    };

    // Manejar la activación del modo Edición
    const handleEdit = (especialidad) => {
        setIsCreating(false); 
        setEditingId(especialidad.id_especialidad);
        
        // Inicializa formData con los datos y convierte el ID a string para el select
        setFormData({
            ...especialidad,
            rol_empleado_id: String(especialidad.rol_empleado_id) || '' 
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
        setNewEspecialidadData({
            ...newEspecialidadData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { rol_empleado_id, especialidad, cedula_profesional } = formData;
        
        if (!rol_empleado_id || !especialidad) {
            alert('Error: Selecciona un empleado y proporciona una especialidad.');
            return; 
        }
        
        const dataToSend = {
            rol_empleado_id: parseInt(rol_empleado_id, 10), // Aseguramos que sea número
            especialidad,
            cedula_profesional
        };

        try {
            await updateEspecialidadVeterinario(editingId, dataToSend);
            alert(`Especialidad con ID ${editingId} actualizada con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchEspecialidades(); 
        } catch (error) {
            alert('Hubo un error al actualizar la especialidad. Revisa la consola.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { rol_empleado_id, especialidad, cedula_profesional } = newEspecialidadData;

        if (!rol_empleado_id || !especialidad) {
            alert('Error: Selecciona un empleado y proporciona una especialidad.');
            return;
        }

        const dataToCreate = {
            rol_empleado_id: parseInt(rol_empleado_id, 10), // Aseguramos que sea número
            especialidad,
            cedula_profesional
        };

        try {
            await createEspecialidadVeterinario(dataToCreate);
            alert(`Especialidad "${especialidad}" creada con éxito.`);
            
            setIsCreating(false);
            setNewEspecialidadData({ rol_empleado_id: '', especialidad: '', cedula_profesional: '' });
            fetchEspecialidades(); 
        } catch (error) {
            alert('Hubo un error al crear la especialidad. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        setNewEspecialidadData({ rol_empleado_id: '', especialidad: '', cedula_profesional: '' });
    };

    // --- 3. Renderizado ---

    if (loading || loadingCatalogs) return <h3>Cargando datos de especialidades y empleados... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    // Si la lista de empleados está vacía, no podemos editar/crear correctamente.
    if (empleados.length === 0) {
        return <h3>Advertencia: No se pudo cargar el catálogo de Empleados (Roles). No se puede crear ni editar.</h3>;
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🩺 Especialidades y Veterinarios Asignados</h2>
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nueva Asignación</h3>
                    
                    <select name="rol_empleado_id" value={newEspecialidadData.rol_empleado_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Empleado --</option>
                        {empleados.map(e => (
                            // Asumo que el ID de la tabla de empleados es id_rol_empleado
                            <option key={e.id_rol_empleado} value={e.id_rol_empleado}>{e.nombre}</option> 
                        ))}
                    </select>

                    <input name="especialidad" value={newEspecialidadData.especialidad} onChange={handleNewDataChange} placeholder="Especialidad (Ej: Cirugía)" required />
                    <input name="cedula_profesional" value={newEspecialidadData.cedula_profesional} onChange={handleNewDataChange} placeholder="Cédula Profesional" />

                    <button type="submit">Guardar Asignación</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID Especialidad</th>
                        <th>Empleado (Veterinario)</th>
                        <th>Especialidad</th>
                        <th>Cédula Profesional</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {especialidades.length === 0 ? (
                         <tr><td colSpan="5">No hay especialidades asignadas.</td></tr>
                    ) : (
                        especialidades.map(especialidad => (
                            (especialidad.id_especialidad === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={especialidad.id_especialidad} className="editing-row">
                                    <td>{especialidad.id_especialidad}</td>
                                    
                                    {/* Dropdown Empleado */}
                                    <td className="compact-select">
                                        <select name="rol_empleado_id" value={formData.rol_empleado_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Seleccionar Empleado --</option>
                                            {empleados.map(e => (
                                                <option key={e.id_rol_empleado} value={e.id_rol_empleado}>{e.nombre}</option>
                                            ))}
                                        </select>
                                    </td>
                                    
                                    <td><input name="especialidad" value={formData.especialidad || ''} onChange={handleFormChange} required /></td>
                                    <td><input name="cedula_profesional" value={formData.cedula_profesional || ''} onChange={handleFormChange} /></td>
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={especialidad.id_especialidad}>
                                    <td>{especialidad.id_especialidad}</td> 
                                    {/* Muestra el nombre traído del backend */}
                                    <td>{especialidad.nombre_empleado || 'N/A'}</td> 
                                    <td>{especialidad.especialidad}</td>
                                    <td>{especialidad.cedula_profesional}</td>
                                    
                                    <td>
                                        <button onClick={() => handleEdit(especialidad)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(especialidad.id_especialidad)}>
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

export default EspecialidadVeterinarioList;