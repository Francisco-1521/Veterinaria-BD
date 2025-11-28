import React, { useState, useEffect } from 'react';
import { getFactura, updateFactura, createFactura, getClientes } from '../services/veterinariaService'; 
import './MascotaList.css'; 

// Función auxiliar para formatear la fecha y hora para el input datetime-local
const formatDateTimeForInput = (fecha, hora) => {
    if (!fecha || !hora) return '';
    // Formato requerido por el input: YYYY-MM-DDTHH:MM:SS
    // Aseguramos que la hora solo tenga HH:MM:SS (o HH:MM)
    const formattedHour = hora.length > 5 ? hora.slice(0, 8) : hora;
    return `${fecha}T${formattedHour}`;
};

function FacturaList() {
    // --- ESTADOS PRINCIPALES ---
    const [facturas, setFacturas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); 
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newFacturaData, setNewFacturaData] = useState({
        cliente_id: '', impuesto: 16.00, total: '', fecha_hora_completa: ''
    });

    // --- ESTADOS PARA CATÁLOGOS (Clientes) ---
    const [clientes, setClientes] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(true);


    // --- 1. Carga de Datos ---
    const fetchFacturas = () => {
        setLoading(true);
        getFactura() 
            .then(data => {
                setFacturas(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de facturas:", err);
                setError("No se pudieron cargar las facturas.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos y catálogos (Clientes)
    useEffect(() => {
        async function loadData() {
            fetchFacturas(); 
            
            try {
                // getClientes debe traer { id_cliente, nombre, ... }
                const clientesData = await getClientes(); 
                setClientes(clientesData);
            } catch (error) {
                console.error("Error al cargar los clientes:", error);
                setError("Fallo al cargar la lista de clientes.");
            } finally {
                setLoadingCatalogs(false);
            }
        }
        loadData();
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar la Factura con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setFacturas(prevFacturas => prevFacturas.filter(f => f.id_factura !== id));
            alert(`Factura con ID ${id} eliminada de la vista local.`);
        }
    };

    // Manejar la activación del modo Edición
    const handleEdit = (factura) => {
        setIsCreating(false); 
        setEditingId(factura.id_factura);
        
        // Inicializa formData con los datos y prepara el campo datetime-local
        const fechaHoraCompleta = formatDateTimeForInput(factura.fecha, factura.hora);

        setFormData({
            ...factura,
            cliente_id: String(factura.cliente_id) || '',
            // Convierte el total a cadena para el input
            total: String(factura.total), 
            impuesto: String(factura.impuesto),
            fecha_hora_completa: fechaHoraCompleta 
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
        setNewFacturaData({
            ...newFacturaData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { cliente_id, impuesto, total, fecha_hora_completa } = formData;
        
        if (!cliente_id || !total || !fecha_hora_completa) {
            alert('Error: Faltan campos obligatorios (Cliente, Total, Fecha/Hora).');
            return; 
        }
        
        const dataToSend = {
            cliente_id: parseInt(cliente_id, 10), // Aseguramos que sea número
            impuesto: parseFloat(impuesto),
            total: parseFloat(total),
            fecha_hora_completa // El backend se encarga de separarla en fecha y hora
        };

        try {
            await updateFactura(editingId, dataToSend);
            alert(`Factura con ID ${editingId} actualizada con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchFacturas(); // Recargar datos para ver el cambio
        } catch (error) {
            alert('Hubo un error al actualizar la factura. Revisa la consola.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { cliente_id, impuesto, total, fecha_hora_completa } = newFacturaData;

        if (!cliente_id || !total || !fecha_hora_completa) {
            alert('Error: Faltan campos obligatorios (Cliente, Total, Fecha/Hora).');
            return;
        }

        const dataToCreate = {
            cliente_id: parseInt(cliente_id, 10), // Aseguramos que sea número
            impuesto: parseFloat(impuesto),
            total: parseFloat(total),
            fecha_hora_completa // El backend se encarga de separarla
        };

        try {
            await createFactura(dataToCreate);
            alert(`Factura creada con éxito.`);
            
            setIsCreating(false);
            setNewFacturaData({ cliente_id: '', impuesto: 16.00, total: '', fecha_hora_completa: '' });
            fetchFacturas(); 
        } catch (error) {
            alert('Hubo un error al crear la factura. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        // Resetear datos a valor por defecto
        setNewFacturaData({ cliente_id: '', impuesto: 16.00, total: '', fecha_hora_completa: '' });
    };

    // --- 3. Renderizado ---

    if (loading || loadingCatalogs) return <h3>Cargando datos de facturas y clientes... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    if (clientes.length === 0) {
        return <h3>Advertencia: No se pudo cargar el catálogo de Clientes. No se puede crear ni editar facturas.</h3>;
    }

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>💰 Gestión de Facturas</h2>
               {/*<button onClick={() => setIsCreating(true)} disabled={editingId !== null}>
                    ➕ Registrar Nueva Factura
                </button>*/}
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Nueva Factura</h3>
                    
                    <select name="cliente_id" value={newFacturaData.cliente_id} onChange={handleNewDataChange} required>
                        <option value="">-- Seleccionar Cliente --</option>
                        {clientes.map(c => (
                            <option key={c.id_cliente} value={c.id_cliente}>{c.nombre}</option> 
                        ))}
                    </select>
                    
                    <input name="impuesto" type="number" step="0.01" value={newFacturaData.impuesto} onChange={handleNewDataChange} placeholder="Impuesto (Ej: 16.00)" required />
                    <input name="total" type="number" step="0.01" value={newFacturaData.total} onChange={handleNewDataChange} placeholder="Total Facturado" required />
                    <input name="fecha_hora_completa" type="datetime-local" value={newFacturaData.fecha_hora_completa} onChange={handleNewDataChange} required />

                    <button type="submit">Guardar Factura</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID Factura</th>
                        <th>Cliente</th>
                        <th>Impuesto (%)</th>
                        <th>Total ($)</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {facturas.length === 0 ? (
                         <tr><td colSpan="7">No hay facturas registradas.</td></tr>
                    ) : (
                        facturas.map(factura => (
                            (factura.id_factura === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={factura.id_factura} className="editing-row">
                                    <td>{factura.id_factura}</td>
                                    
                                    {/* Dropdown Cliente */}
                                    <td className="compact-select">
                                        <select name="cliente_id" value={formData.cliente_id || ''} onChange={handleFormChange} required>
                                            <option value="">-- Seleccionar Cliente --</option>
                                            {clientes.map(c => (
                                                <option key={c.id_cliente} value={c.id_cliente}>{c.nombre}</option>
                                            ))}
                                        </select>
                                    </td>
                                    
                                    <td><input name="impuesto" type="number" step="0.01" value={formData.impuesto || ''} onChange={handleFormChange} required /></td>
                                    <td><input name="total" type="number" step="0.01" value={formData.total || ''} onChange={handleFormChange} required /></td>
                                    
                                    <td colSpan="2">
                                        <input name="fecha_hora_completa" type="datetime-local" value={formData.fecha_hora_completa || ''} onChange={handleFormChange} required />
                                    </td>
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={factura.id_factura}>
                                    <td>{factura.id_factura}</td> 
                                    {/* Muestra el nombre_cliente traído del backend */}
                                    <td>{factura.nombre_cliente || 'N/A'}</td> 
                                    <td>{factura.impuesto ? `${parseFloat(factura.impuesto).toFixed(2)}%` : 'N/A'}</td>
                                    <td>{factura.total ? `$${parseFloat(factura.total).toFixed(2)}` : '$0.00'}</td>
                                    <td>{factura.fecha}</td>
                                    <td>{factura.hora}</td>
                                    
                                    <td>
                                        <button onClick={() => handleEdit(factura)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(factura.id_factura)}>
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

export default FacturaList;