import React, { useState, useEffect } from 'react';
import { getPago, updatePago, createPago } from '../services/veterinariaService'; 
import './MascotaList.css'; 

// --- Función Auxiliar ---
// Combina fecha (YYYY-MM-DD) y hora (HH:MM:SS) a formato HTML datetime-local (YYYY-MM-DDTHH:MM)
const formatDateTimeForInput = (fecha, hora) => {
    if (!fecha) return '';
    // Extraemos solo HH:MM si la hora existe, si no, usamos 00:00
    const timePart = hora ? hora.slice(0, 5) : '00:00'; 
    return `${fecha}T${timePart}`;
};

// --- Tipos de Pago fijos para el Dropdown ---
const TIPOS_PAGO = [
    "Efectivo", 
    "Tarjeta de Crédito", 
    "Tarjeta de Débito", 
    "Transferencia Bancaria",
    "Cheque"
];


function PagoList() {
    // --- ESTADOS PRINCIPALES ---
    const [pagos, setPagos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // --- ESTADOS PARA EDICIÓN ---
    const [editingId, setEditingId] = useState(null); 
    const [formData, setFormData] = useState({}); // Contiene monto, tipo_pago, fecha_pago
    
    // --- ESTADOS PARA CREACIÓN RÁPIDA ---
    const [isCreating, setIsCreating] = useState(false);
    const [newPagoData, setNewPagoData] = useState({
        monto: '', tipo_pago: '', fecha_pago: '' // fecha_pago es el campo unificado
    });


    // --- 1. Carga de Datos ---
    const fetchPagos = () => {
        setLoading(true);
        getPago() 
            .then(data => {
                // Preprocesamos los datos para unificar fecha y hora en 'fecha_pago'
                const processedData = data.map(pago => ({
                    ...pago,
                    // Creamos el campo unificado que el formulario usará
                    fecha_pago: formatDateTimeForInput(pago.fecha, pago.hora) 
                }));
                setPagos(processedData);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error al cargar la lista de pagos:", err);
                setError("No se pudieron cargar los pagos.");
                setLoading(false);
            });
    };
    
    // Carga inicial de datos
    useEffect(() => {
        fetchPagos(); 
    }, []);

    // --- 2. Funciones de Edición y Eliminación ---

    // Ocultar fila del frontend (SOLO FRONTEND)
    const handleDelete = (id) => {
        // En una aplicación real, harías una llamada DELETE al backend
        if (window.confirm(`¿Estás seguro de que quieres ocultar el Pago con ID ${id} de esta lista? (Eliminación solo visual)`)) {
            setPagos(prevPagos => prevPagos.filter(p => p.id_pago !== id));
            alert(`Pago con ID ${id} eliminado de la vista local.`);
        }
    };

    // Manejar la activación del modo Edición
    const handleEdit = (pago) => {
        setIsCreating(false); 
        setEditingId(pago.id_pago);
        
        // Inicializa formData con los datos, incluyendo el campo unificado 'fecha_pago'
        setFormData({
            ...pago,
            monto: String(pago.monto) || '', // Asegurar que monto es string para el input
            fecha_pago: pago.fecha_pago || '' 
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
        setNewPagoData({
            ...newPagoData,
            [e.target.name]: e.target.value
        });
    };

    // Enviar la actualización al Backend
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        const { monto, tipo_pago, fecha_pago } = formData;
        
        if (!monto || !tipo_pago || !fecha_pago) {
            alert('Error: Todos los campos son obligatorios.');
            return; 
        }
        
        const dataToSend = {
            monto: parseFloat(monto), // Aseguramos que monto es número
            tipo_pago,
            fecha_pago // Se envía el campo unificado al backend para su división
        };

        try {
            await updatePago(editingId, dataToSend);
            alert(`Pago con ID ${editingId} actualizado con éxito.`);
            
            setEditingId(null);
            setFormData({});
            fetchPagos(); // Recargar datos para ver el cambio
        } catch (error) {
            alert('Hubo un error al actualizar el pago. Revisa la consola.'); 
        }
    };
    
    // Enviar la creación al Backend
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        
        const { monto, tipo_pago, fecha_pago } = newPagoData;

        if (!monto || !tipo_pago || !fecha_pago) {
            alert('Error: Todos los campos son obligatorios.');
            return;
        }

        const dataToCreate = {
            monto: parseFloat(monto),
            tipo_pago,
            fecha_pago
        };

        try {
            await createPago(dataToCreate);
            alert(`Pago por $${monto} creado con éxito.`);
            
            setIsCreating(false);
            setNewPagoData({ monto: '', tipo_pago: '', fecha_pago: '' });
            fetchPagos(); 
        } catch (error) {
            alert('Hubo un error al crear el pago. Revisa la consola.');
        }
    };

    // Cancelar edición/creación
    const handleCancel = () => {
        setEditingId(null);
        setFormData({});
        setIsCreating(false);
        setNewPagoData({ monto: '', tipo_pago: '', fecha_pago: '' });
    };

    // --- 3. Renderizado ---

    if (loading) return <h3>Cargando listado de pagos... ⏳</h3>;
    if (error) return <p className="error-message">❌ {error}</p>;
    
    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>💰 Gestión de Pagos</h2>
                {/* <button onClick={() => setIsCreating(true)} disabled={editingId !== null}>
                    ➕ Registrar Nuevo Pago
                </button> */}
            </div>
            
            {/* Formulario de Creación Rápida */}
            {isCreating && (
                <form onSubmit={handleCreateSubmit} className="creation-form">
                    <h3>Registrar Pago</h3>
                    
                    <input 
                        type="number" 
                        name="monto" 
                        value={newPagoData.monto} 
                        onChange={handleNewDataChange} 
                        placeholder="Monto" 
                        step="0.01" 
                        min="0.01"
                        required 
                    />
                    
                    <select 
                        name="tipo_pago" 
                        value={newPagoData.tipo_pago} 
                        onChange={handleNewDataChange} 
                        required
                    >
                        <option value="">-- Tipo de Pago --</option>
                        {TIPOS_PAGO.map(tipo => (
                            <option key={tipo} value={tipo}>{tipo}</option>
                        ))}
                    </select>

                    <input 
                        type="datetime-local" 
                        name="fecha_pago" 
                        value={newPagoData.fecha_pago} 
                        onChange={handleNewDataChange} 
                        required 
                    />

                    <button type="submit">Guardar Pago</button>
                    <button type="button" onClick={handleCancel}>Cancelar</button>
                </form>
            )}

            <hr />

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Monto</th>
                        <th>Tipo de Pago</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {pagos.length === 0 ? (
                         <tr><td colSpan="6">No hay pagos registrados.</td></tr>
                    ) : (
                        pagos.map(pago => (
                            (pago.id_pago === editingId) ? (
                                // --- FILA DE EDICIÓN ---
                                <tr key={pago.id_pago} className="editing-row">
                                    <td>{pago.id_pago}</td>
                                    
                                    <td>
                                        <input 
                                            type="number" 
                                            name="monto" 
                                            value={formData.monto || ''} 
                                            onChange={handleFormChange} 
                                            step="0.01" 
                                            min="0.01"
                                            required 
                                        />
                                    </td>
                                    
                                    <td>
                                        <select name="tipo_pago" value={formData.tipo_pago || ''} onChange={handleFormChange} required>
                                            <option value="">-- Tipo de Pago --</option>
                                            {TIPOS_PAGO.map(tipo => (
                                                <option key={tipo} value={tipo}>{tipo}</option>
                                            ))}
                                        </select>
                                    </td>

                                    <td colSpan="2">
                                        <input 
                                            type="datetime-local" 
                                            name="fecha_pago" 
                                            value={formData.fecha_pago || ''} 
                                            onChange={handleFormChange} 
                                            required 
                                        />
                                    </td>
                                    
                                    <td className="action-buttons-editing">
                                        <button onClick={handleUpdate}>Guardar</button>
                                        <button onClick={handleCancel}>Cancelar</button>
                                    </td>
                                </tr>
                            ) : (
                                // --- FILA NORMAL (VISUALIZACIÓN) ---
                                <tr key={pago.id_pago}>
                                    <td>{pago.id_pago}</td> 
                                    {/* Formateo de Monto a moneda (ej: $550.00) */}
                                    <td>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(pago.monto)}</td> 
                                    <td>{pago.tipo_pago}</td> 
                                    <td>{pago.fecha}</td> 
                                    <td>{pago.hora ? pago.hora.slice(0, 5) : 'N/A'}</td> 
                                    
                                    <td>
                                        <button onClick={() => handleEdit(pago)}>
                                            Editar
                                        </button>
                                        {/* Eliminación solo visual en frontend */}
                                        <button onClick={() => handleDelete(pago.id_pago)}>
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

export default PagoList;