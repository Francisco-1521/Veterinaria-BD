import React, { useState, useEffect } from 'react';
import { getRaza, updateRaza } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function RazaList() {
    const [razas, setRazas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingRazaId, setEditingRazaId] = useState(null);
    const [formData, setFormData] = useState({});

    // 1. Función para cargar o recargar los datos
    const fetchRazas = () => {
        setLoading(true);
        getRaza()
            .then(data => {
                setRazas(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("No se pudieron cargar las razas:", err);
                setLoading(false);
            });
    };

    // Carga inicial de datos
    useEffect(() => {
        fetchRazas();
    }, []);

    // 2. FUNCIÓN DE ELIMINACIÓN SIMULADA (SOLO FRONTTEND)
    const handleDelete = (id) => {
        // Pedir confirmación
        if (window.confirm(`¿Estás seguro de que quieres ocultar la raza con ID ${id} de esta lista? (NO se eliminará de la base de datos)`)) {
            
            // Filtra la lista actual de razas para crear un nuevo estado sin el elemento "eliminado"
            setRazas(prevRazas => {
                return prevRazas.filter(raza => raza.id_raza !== id);
            });
            
            // Notificar al usuario que la acción fue local
            alert(`Raza con ID ${id} ha sido eliminada de la vista local.`);
            
            // Si estaba editando la que se va a eliminar, cancela la edición
            if (editingRazaId === id) {
                handleCancelEdit();
            }
        }
    };

    // --- FUNCIONES DE EDICIÓN ---
    
    // Inicia el modo de edición
    const handleEdit = (raza) => {
        setEditingRazaId(raza.id_raza);
        setFormData({
            tipoRaza: raza.tipoRaza
        });
    };

    // Maneja el cambio en el input del formulario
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
            if (!formData.tipoRaza || formData.tipoRaza.trim() === '') {
                alert('El nombre de la raza no puede estar vacío.');
                return;
            }

            // Llama a la función de actualización del servicio
            await updateRaza(editingRazaId, formData); 
            alert(`Raza con ID ${editingRazaId} actualizada.`);
            
            // Finaliza la edición y recarga la lista
            setEditingRazaId(null);
            setFormData({});
            fetchRazas(); 
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            alert('Hubo un error al actualizar la raza. Revise la consola.');
        }
    };
    
    // Cancela el modo de edición
    const handleCancelEdit = () => {
        setEditingRazaId(null);
        setFormData({});
    };

    // --- RENDERING ---
    
    if (loading) return <p>Cargando razas...</p>;
    if (razas.length === 0) return <p>No hay razas registradas.</p>;

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🐶 Razas Registradas</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tipo de Raza</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {razas.map(raza => (
                        (raza.id_raza === editingRazaId) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={raza.id_raza} className="editing-row">
                                <td>{raza.id_raza}</td>
                                <td>
                                    <input 
                                        type="text" 
                                        name="tipoRaza" 
                                        value={formData.tipoRaza || ''} 
                                        onChange={handleFormChange} 
                                    />
                                </td>
                                <td className="action-buttons-editing">
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={raza.id_raza}>
                                <td>{raza.id_raza}</td> 
                                <td>{raza.tipoRaza}</td>
                                <td>
                                    <button onClick={() => handleEdit(raza)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(raza.id_raza)} className="delete-button">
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

export default RazaList;