import React, { useState, useEffect } from 'react';
import { getMascotas, updateMascota, getClientes, getEspecies} from '../services/veterinariaService'; 
import './MascotaList.css';

function MascotaList() {
    const [mascotas, setMascotas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingMascota, setEditingMascota] = useState(null);
    const [formData, setFormData] = useState({});

    const [clientes, setClientes] = useState([]);
    const [especies, setEspecies] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);

// 1. Función para cargar o recargar los datos
    const fetchMascotas = () => {
        getMascotas()
            .then(data => {
                setMascotas(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("No se pudieron cargar las mascotas:", err);
                setLoading(false);
            });
    };

// NUEVO useEffect: Carga los catálogos una sola vez 
    useEffect(() => {
        async function loadData() {
            // Cargar mascotas
            fetchMascotas(); 
            
            // Cargar catálogos
            try {
                const [clientesData, especiesData] = await Promise.all([
                    getClientes(),
                    getEspecies()
                ]);
                setClientes(clientesData);
                setEspecies(especiesData);
            } catch (error) {
                console.error("Error al cargar los catálogos de clientes/especies:", error);
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);
    
// 3. FUNCIÓN MODIFICADA: Elimina solo del estado local (frontend)
    const handleDelete = (id) => {
        // Pedir confirmación
        if (window.confirm(`¿Estás seguro de que quieres ocultar la mascota con ID ${id} de esta lista? (NO se eliminará de la base de datos)`)) {
            
            // Filtra la lista actual de mascotas para crear un nuevo estado sin el elemento eliminado
            setMascotas(prevMascotas => {
                return prevMascotas.filter(mascota => mascota.id_mascota !== id);
            });
            
            // Notificar al usuario que la acción fue local
            alert(`Mascota con ID ${id} ha sido eliminada de la vista local.`);
            
        }
    };

    // FUNCIONES DE EDICIÓN 
    
    const handleEdit = (mascota) => {
        setEditingMascota(mascota.id_mascota);
        setFormData({
            ...mascota,
            cliente_id: mascota.cliente_id || '', 
            especie_id: mascota.especie_id || '',
        });
    };

    const handleFormChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const updatedData = {
                ...formData,
                edad: formData.edad ? parseInt(formData.edad, 10) : null, 
                peso: formData.peso ? parseFloat(formData.peso) : null,
                cliente_id: formData.cliente_id ? parseInt(formData.cliente_id, 10) : null,
                especie_id: formData.especie_id ? parseInt(formData.especie_id, 10) : null,
            };
            
            await updateMascota(editingMascota, updatedData);
            alert(`Mascota con ID ${editingMascota} actualizada.`);
            
            setEditingMascota(null);
            setFormData({});
            fetchMascotas(); // Recarga la lista
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            alert('Hubo un error al actualizar la mascota. Revise la consola.');
        }
    };
    
    const handleCancelEdit = () => {
        setEditingMascota(null);
        setFormData({});
    };

    if (loading || loadingCatalogs) return <p>Cargando datos...</p>;
    if (mascotas.length === 0) return <p>No hay mascotas registradas.</p>;
    
    if (clientes.length === 0) return <h3>Error: No hay clientes para editar la FK.</h3>;
    if (especies.length === 0) return <h3>Error: No hay especies para editar la FK.</h3>;
    
    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>Mascotas Registradas</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Sexo</th> 
                        <th>Edad</th>
                        <th>RUAC</th>
                        <th>Peso</th>
                        <th>Cliente</th>
                        <th>Especie</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {mascotas.map(mascota => (
                        (mascota.id_mascota === editingMascota) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={mascota.id_mascota} className="editing-row">
                                <td>{mascota.id_mascota}</td>
                                <td className="compact-field"><input type="text" name="nombre" value={formData.nombre || ''} onChange={handleFormChange} /></td>
                                <td className="compact-field"><input type="text" name="sexo" value={formData.sexo || ''} onChange={handleFormChange} /></td>
                                <td className="compact-field"><input type="number" name="edad" value={formData.edad || ''} onChange={handleFormChange} /></td>
                                <td className="compact-field"><input type="text" name="ruac" value={formData.ruac || ''} onChange={handleFormChange} /></td>
                                <td className="compact-field"><input type="number" name="peso" value={formData.peso || ''} onChange={handleFormChange} /></td>
                                <td className="compact-select">
                                    <select name="cliente_id" value={formData.cliente_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Seleccionar Cliente --</option> 
                                        {clientes.map(cliente => (
                                            <option key={cliente.id_cliente} value={cliente.id_cliente}>
                                                {cliente.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                
                                <td className="compact-select"> 
                                    <select name="especie_id" value={formData.especie_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Seleccionar Especie --</option>
                                        {especies.map(especie => (
                                            <option key={especie.id_especie} value={especie.id_especie}>
                                                {especie.tipoEspecie}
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
                            <tr key={mascota.id_mascota}>
                                <td>{mascota.id_mascota}</td> 
                                <td>{mascota.nombre}</td>
                                <td>{mascota.sexo}</td>
                                <td>{mascota.edad}</td>
                                <td>{mascota.ruac}</td>
                                <td>{mascota.peso}</td>
                                <td>{mascota.nombre_cliente || 'N/A'}</td>
                                <td>{mascota.tipoEspecie || 'N/A'}</td>
                                <td>
                                    <button onClick={() => handleEdit(mascota)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(mascota.id_mascota)}>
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

export default MascotaList;