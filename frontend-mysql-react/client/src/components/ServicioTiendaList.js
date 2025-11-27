import React, { useState, useEffect } from 'react';
import { getServicioTienda, updateServicioTienda } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function ServicioTiendaList() {
    const [productosTienda, setProductosTienda] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({});

    // Carga de los productos de tienda al montar el componente
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Llama a la ruta GET /servicio-tienda que devuelve 'nombre_servicio'
            const data = await getServicioTienda();
            
            setProductosTienda(data.map(item => ({
                ...item,
                // Asegurar que la cantidad sea numérica para el formulario
                cantidad: parseInt(item.cantidad, 10) 
            })));
        } catch (err) {
            console.error("No se pudieron cargar los datos de tienda:", err);
        } finally {
            setLoading(false);
        }
    };

    // --- FUNCIONES DE ACCIÓN ---

    // Maneja la acción de eliminar (ocultar de la lista local)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar el producto con ID ${id} de la tienda? (Solo se oculta de esta lista, no de la DB)`)) {
            setProductosTienda(prev => prev.filter(item => item.id_servicio_tienda !== id));
            console.log(`Producto con ID ${id} eliminado de la vista local.`);
            if (editingId === id) handleCancelEdit();
        }
    };

    // Inicia el modo de edición
    const handleEdit = (producto) => {
        setEditingId(producto.id_servicio_tienda);
        setFormData({
            nombre_producto: producto.nombre_producto,
            cantidad: producto.cantidad,
            // Los campos servicio_id y nombre_servicio no se editan
        });
    };

    // Cancela el modo de edición
    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({});
    };

    // Maneja los cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        
        // Convertir cantidad a número entero
        let processedValue = name === 'cantidad' ? (value === '' ? '' : parseInt(value, 10)) : value;

        setFormData({
            ...formData,
            [name]: processedValue
        });
    };

    // Maneja la actualización (Llama a la ruta PUT)
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Validación
            if (!formData.nombre_producto || isNaN(formData.cantidad) || formData.cantidad < 0) {
                console.error('El Nombre del Producto y la Cantidad (un número >= 0) son obligatorios.');
                return;
            }

            // Llama a la ruta PUT /servicio-tienda/:id
            // El backend solo espera nombre_producto y cantidad
            await updateServicioTienda(editingId, {
                nombre_producto: formData.nombre_producto,
                cantidad: formData.cantidad
            }); 
            console.log(`Producto de tienda con ID ${editingId} actualizado.`);
            
            setEditingId(null);
            setFormData({});
            fetchData(); // Recarga los datos para reflejar los cambios
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            console.error('Hubo un error al actualizar el producto de tienda. Revise la consola.');
        }
    };

    // --- RENDERING ---
    
    if (loading) return <p>Cargando lista de productos de tienda...</p>;
    if (productosTienda.length === 0) return <p>No hay productos de tienda registrados.</p>;

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🛍️ Inventario de Productos de Tienda</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID Producto</th>
                        <th>Servicio Base (Nombre)</th> 
                        <th>Nombre del Producto</th>
                        <th>Cantidad en Stock</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {productosTienda.map(item => (
                        (item.id_servicio_tienda === editingId) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={item.id_servicio_tienda} className="editing-row">
                                <td>{item.id_servicio_tienda}</td>
                                
                                {/* Muestra el nombre del servicio base, pero no es editable */}
                                <td>{item.nombre_servicio || 'N/A'}</td> 
                                
                                <td className="compact-field">
                                    <input type="text" name="nombre_producto" value={formData.nombre_producto || ''} onChange={handleFormChange} />
                                </td>
                                
                                <td className="compact-field">
                                    <input 
                                        type="number" 
                                        name="cantidad" 
                                        value={formData.cantidad === null || formData.cantidad === undefined ? '' : formData.cantidad} 
                                        onChange={handleFormChange} 
                                        min="0"
                                    />
                                </td>
                                
                                <td className="action-buttons-editing">
                                    <button onClick={handleUpdate}>Guardar</button>
                                    <button onClick={handleCancelEdit}>Cancelar</button>
                                </td>
                            </tr>
                        ) : (
                            // --- FILA NORMAL (VISUALIZACIÓN) ---
                            <tr key={item.id_servicio_tienda}>
                                <td>{item.id_servicio_tienda}</td> 
                                {/* Muestra el nombre del servicio proveniente del JOIN (nombre_servicio) */}
                                <td>
                                    {item.nombre_servicio 
                                        ? item.nombre_servicio 
                                        : `ID: ${item.servicio_id} (No encontrado)`
                                    }
                                </td>
                                <td>{item.nombre_producto}</td>
                                <td>{item.cantidad}</td>
                                <td>
                                    <button onClick={() => handleEdit(item)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(item.id_servicio_tienda)} className="delete-button">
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

export default ServicioTiendaList;