import React, { useState, useEffect } from 'react';
import { getRolEmpleado, updateRolEmpleado } from '../services/veterinariaService'; 
import './MascotaList.css';

function RolEmpleadoList() {
    const [empleados, setEmpleados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingEmpleadoId, setEditingEmpleadoId] = useState(null);
    const [formData, setFormData] = useState({});

    // Lista de puestos fijos para usar en el select (puedes ajustarla)
    const puestosDisponibles = ['Veterinario', 'Recepcionista', 'Peluquero', 'Administrador'];

    // 1. Función para cargar o recargar los datos
    const fetchEmpleados = () => {
        setLoading(true);
        // Asumiendo que tienes getRolEmpleados() en tu servicio
        getRolEmpleado()
            .then(data => {
                setEmpleados(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("No se pudieron cargar los empleados:", err);
                setLoading(false);
            });
    };

    // Carga inicial de datos
    useEffect(() => {
        fetchEmpleados();
    }, []);

    // 2. FUNCIÓN DE ELIMINACIÓN SIMULADA (SOLO FRONTTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar al empleado con ID ${id} de esta lista? (NO se eliminará de la base de datos)`)) {
            
            // Filtra la lista actual de empleados
            setEmpleados(prevEmpleados => {
                return prevEmpleados.filter(empleado => empleado.id_rol_empleado !== id);
            });
            
            alert(`Empleado con ID ${id} ha sido eliminado de la vista local.`);
            
            // Cancela la edición si estaba editando este empleado
            if (editingEmpleadoId === id) {
                handleCancelEdit();
            }
        }
    };

    // --- FUNCIONES DE EDICIÓN ---
    
    // Inicia el modo de edición
    const handleEdit = (empleado) => {
        setEditingEmpleadoId(empleado.id_rol_empleado);
        setFormData({
            telefono: empleado.telefono,
            nombre: empleado.nombre,
            apellido: empleado.apellido,
            puesto: empleado.puesto,
            correo: empleado.correo,
        });
    };

    // Maneja el cambio en el input/select del formulario
    const handleFormChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Maneja el guardado de la edición
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Validación simple
            if (!formData.nombre || !formData.puesto) {
                alert('Los campos Nombre y Puesto son obligatorios.');
                return;
            }

            // Asumiendo que updateRolEmpleado(id, data) existe en tu servicio
            await updateRolEmpleado(editingEmpleadoId, formData); 
            alert(`Empleado con ID ${editingEmpleadoId} actualizado.`);
            
            // Finaliza la edición y recarga la lista
            setEditingEmpleadoId(null);
            setFormData({});
            fetchEmpleados(); 
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            alert('Hubo un error al actualizar el empleado. Revise la consola.');
        }
    };
    
    // Cancela el modo de edición
    const handleCancelEdit = () => {
        setEditingEmpleadoId(null);
        setFormData({});
    };

    // --- RENDERING ---
    
    if (loading) return <p>Cargando lista de empleados...</p>;
    if (empleados.length === 0) return <p>No hay empleados registrados.</p>;

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>👥 Roles de Empleados</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Teléfono</th>
                        <th>Nombre</th>
                        <th>Apellido</th>
                        <th>Puesto</th>
                        <th>Correo</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {empleados.map(empleado => (
                        (empleado.id_rol_empleado === editingEmpleadoId) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={empleado.id_rol_empleado} className="editing-row">
                                <td>{empleado.id_rol_empleado}</td>
                                <td className="compact-field"><input type="text" name="telefono" value={formData.telefono || ''} onChange={handleFormChange} /></td>
                                <td className="compact-field"><input type="text" name="nombre" value={formData.nombre || ''} onChange={handleFormChange} /></td>
                                <td className="compact-field"><input type="text" name="apellido" value={formData.apellido || ''} onChange={handleFormChange} /></td>
                                
                                <td className="compact-select">
                                    <select name="puesto" value={formData.puesto || ''} onChange={handleFormChange} required>
                                        <option value="">-- Seleccionar Puesto --</option>
                                        {puestosDisponibles.map(puesto => (
                                            <option key={puesto} value={puesto}>{puesto}</option>
                                        ))}
                                    </select>
                                </td>
                                
                                <td className="compact-field"><input type="email" name="correo" value={formData.correo || ''} onChange={handleFormChange} /></td>
                                
                                <td className="action-buttons-editing">
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={empleado.id_rol_empleado}>
                                <td>{empleado.id_rol_empleado}</td> 
                                <td>{empleado.telefono}</td>
                                <td>{empleado.nombre}</td>
                                <td>{empleado.apellido}</td>
                                <td>{empleado.puesto}</td>
                                <td>{empleado.correo}</td>
                                <td>
                                    <button onClick={() => handleEdit(empleado)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(empleado.id_rol_empleado)} className="delete-button">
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

export default RolEmpleadoList;