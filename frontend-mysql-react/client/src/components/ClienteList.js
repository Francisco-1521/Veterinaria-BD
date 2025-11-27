// client/src/components/ClienteList.js
import React, { useState, useEffect } from 'react';
import { getClientes, updateCliente, createCliente, getMascotas} from '../services/veterinariaService'; 
import './MascotaList.css'; // Usamos el mismo estilo

function ClienteList() {
    // --- ESTADOS PRINCIPALES ---
    const [clientes, setClientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingCliente, setEditingCliente] = useState(null); // ID del cliente editando
    const [formData, setFormData] = useState({}); // Datos del cliente en edición/creación
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newClienteData, setNewClienteData] = useState({
        nombre: '', telefono: '', curp: '', correo: '', direccion: '', mascota_id: ''
    });

    // --- ESTADOS PARA CATÁLOGOS ---
    const [mascotas, setMascotas] = useState([]); // Para el campo mascota_id
    const [loadingMascotas, setLoadingMascotas] = useState(true);


    // --- 1. Carga de Datos ---
    const fetchClientes = () => {
        setLoading(true);
        getClientes() 
            .then(data => {
                setClientes(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de clientes:", err);
                setError("No se pudieron cargar los clientes.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos
    useEffect(() => {
        fetchClientes(); 
        
        // Cargar Catálogos de Mascotas (si es necesario para la FK)
        getMascotas()
            .then(data => {
                setMascotas(data);
                setLoadingMascotas(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de mascotas:", err);
                // No configuramos error para no detener el componente si falla solo la FK
                setLoadingMascotas(false);
            });
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Manejar la activación del modo Edición
    const handleEdit = (cliente) => {
        setIsCreating(false); // Desactiva la creación si se activa la edición
        setEditingCliente(cliente.id_cliente);
        
        // Inicializa formData con los datos del cliente
        setFormData({
            ...cliente,
            // Asegura que mascota_id sea string para el select
            mascota_id: String(cliente.mascota_id) || '' 
        });
    };

    // Manejar cambios en el formulario de edición
    const handleFormChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    // Manejar cambios en el formulario de creación
    const handleNewClienteChange = (e) => {
        setNewClienteData({
            ...newClienteData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        // Los campos de texto no necesitan parseInt, solo la FK si la usaras.
        // Dado que tu backend PUT no usa mascota_id, solo actualizamos los campos de texto:
        const { nombre, telefono, curp, correo, direccion } = formData;
        
        if (!nombre || !telefono) {
            alert('Error: El nombre y el teléfono no pueden estar vacíos.');
            return; 
        }

        try {
            const updatedData = { nombre, telefono, curp, correo, direccion };
            
            await updateCliente(editingCliente, updatedData);
            alert(`Cliente con ID ${editingCliente} actualizado con éxito.`);
            
            setEditingCliente(null);
            setFormData({});
            fetchClientes(); 
        } catch (error) {
            alert('Hubo un error al actualizar el cliente. Revisa la consola y el backend.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        const dataToCreate = {
            ...newClienteData,
            // Convertimos la Mascota ID a número si no está vacío, si no, es NULL (o 0 si la BD no acepta NULL)
            mascota_id: newClienteData.mascota_id ? parseInt(newClienteData.mascota_id, 10) : null 
        };
        
        if (!dataToCreate.nombre || !dataToCreate.telefono) {
            alert('Error: El nombre y el teléfono son obligatorios.');
            return;
        }

        try {
            await createCliente(dataToCreate);
            alert(`Cliente "${dataToCreate.nombre}" creado con éxito.`);
            
            setIsCreating(false);
            setNewClienteData({ nombre: '', telefono: '', curp: '', correo: '', direccion: '', mascota_id: '' });
            fetchClientes(); 
        } catch (error) {
            alert('Hubo un error al crear el cliente. Revisa la consola y el backend.');
        }
    };

    // Ocultar fila del frontend
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar el Cliente con ID ${id} de esta lista? (Eliminación solo visual)`)) {
           setClientes(prevClientes => prevClientes.filter(cliente => cliente.id_cliente !== id));
            alert(`Cliente con ID ${id} eliminado de la vista local.`);
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingCliente(null);
        setFormData({});
        setIsCreating(false);
        setNewClienteData({ nombre: '', telefono: '', curp: '', correo: '', direccion: '', mascota_id: '' });
    };

    // --- 3. Renderizado ---

    if (loading) return <h3>Cargando datos de clientes... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    // Verificación de catálogos
    if (mascotas.length === 0 && !loadingMascotas) {
        // Muestra una advertencia, pero no bloquea el componente, ya que Cliente es la tabla principal aquí.
        // console.warn("Faltan datos de mascotas.");
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>👥 Gestión de Clientes</h2>
                <button onClick={() => setIsCreating(true)} disabled={editingCliente !== null}>
                    ➕ Agregar Nuevo Cliente
                </button>
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nuevo Cliente</h3>
                    <input name="nombre" value={newClienteData.nombre} onChange={handleNewClienteChange} placeholder="Nombre" required />
                    <input name="telefono" value={newClienteData.telefono} onChange={handleNewClienteChange} placeholder="Teléfono" required />
                    <input name="curp" value={newClienteData.curp} onChange={handleNewClienteChange} placeholder="CURP" />
                    <input name="correo" value={newClienteData.correo} onChange={handleNewClienteChange} placeholder="Correo" />
                    <input name="direccion" value={newClienteData.direccion} onChange={handleNewClienteChange} placeholder="Dirección" />
                    
                    <select name="mascota_id" value={newClienteData.mascota_id} onChange={handleNewClienteChange}>
                        <option value="">-- Asignar Mascota (Opcional) --</option>
                        {mascotas.map(m => (<option key={m.id_mascota} value={m.id_mascota}>{m.nombre} (ID: {m.id_mascota})</option>))}
                    </select>

                    <button type="submit">Guardar Cliente</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th> 
                        <th>Teléfono</th>
                        <th>CURP</th>
                        <th>Correo</th>
                        <th>Dirección</th>
                        <th>ID Mascota</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {clientes.length === 0 ? (
                         <tr><td colSpan="8">No hay clientes registrados.</td></tr>
                    ) : (
                        clientes.map(cliente => (
                            (cliente.id_cliente === editingCliente) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={cliente.id_cliente} className="editing-row">
                                    <td>{cliente.id_cliente}</td>
                                    <td><input name="nombre" value={formData.nombre || ''} onChange={handleFormChange} required /></td>
                                    <td><input name="telefono" value={formData.telefono || ''} onChange={handleFormChange} required /></td>
                                    <td><input name="curp" value={formData.curp || ''} onChange={handleFormChange} /></td>
                                    <td><input name="correo" value={formData.correo || ''} onChange={handleFormChange} /></td>
                                    <td><input name="direccion" value={formData.direccion || ''} onChange={handleFormChange} /></td>
                                    {/* El campo mascota_id no se edita en tu PUT de backend, pero se muestra: */}
                                    <td>{cliente.mascota_id || 'N/A'}</td> 
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={cliente.id_cliente}>
                                    <td>{cliente.id_cliente}</td> 
                                    <td>{cliente.nombre}</td> 
                                    <td>{cliente.telefono}</td>
                                    <td>{cliente.curp}</td>
                                    <td>{cliente.correo}</td>
                                    <td>{cliente.direccion}</td>
                                    <td>{cliente.nombre_mascota || 'N/A'}</td> 
                                    
                                    <td>
                                        <button onClick={() => handleEdit(cliente)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(cliente.id_cliente)}>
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

export default ClienteList;