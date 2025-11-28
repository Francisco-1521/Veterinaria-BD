import React, { useState, useEffect } from 'react';
import { getRecibo, updateRecibo } from '../services/veterinariaService'; 
import { getServicio, getRolEmpleado, getPago } from '../services/veterinariaService'; 
import './MascotaList.css'; 

function ReciboList() {
    const [recibos, setRecibos] = useState([]);
    const [servicios, setServicios] = useState([]); 
    const [empleados, setEmpleados] = useState([]); 
    const [pagos, setPagos] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        fetchData();
        fetchDependencies();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Cargar la lista de recibos (con JOINs resueltos)
            const recibosData = await getRecibo();
            setRecibos(recibosData);
        } catch (err) {
            console.error("No se pudieron cargar los recibos:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchDependencies = async () => {
        try {
            const [serviciosData, empleadosData, pagosData] = await Promise.all([
                getServicio(), 
                getRolEmpleado(), 
                getPago()
            ]);
            
            setServicios(serviciosData);
            setEmpleados(empleadosData);
            setPagos(pagosData);
        } catch (error) {
            console.error("Error al cargar dependencias (Servicios, Empleados, Pagos):", error);
        }
    };

    // --- FUNCIONES DE ACCIÓN ---

    const handleDelete = (id) => {
        if (window.confirm(`¿Estás seguro de que quieres ocultar el recibo con ID ${id}?`)) {
            setRecibos(prev => prev.filter(r => r.id_recibo !== id));
            console.log(`Recibo con ID ${id} eliminado de la vista local.`);
            if (editingId === id) handleCancelEdit();
        }
    };

    const handleEdit = (recibo) => {
        setEditingId(recibo.id_recibo);
        // Cargar los IDs actuales en el formulario para edición
        setFormData({
            pago_id: recibo.pago_id,
            servicio_id: recibo.servicio_id,
            rol_empleado_id: recibo.rol_empleado_id,
        });
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({});
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        
        // Convertir IDs a números enteros
        setFormData({
            ...formData,
            [name]: parseInt(value, 10)
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            if (!formData.pago_id || !formData.servicio_id || !formData.rol_empleado_id) {
                console.error('Todos los campos son obligatorios.');
                return;
            }

            // El PUT envía los IDs actualizados
            await updateRecibo(editingId, formData); 
            console.log(`Recibo con ID ${editingId} actualizado.`);
            
            setEditingId(null);
            setFormData({});
            fetchData(); // Recarga los datos para ver los nombres actualizados
        } catch (error) {
            console.error('Detalles del error de actualización:', error); 
            console.error('Hubo un error al actualizar el recibo. Revise la consola.');
        }
    };

    // --- RENDERING ---
    
    if (loading) return <p>Cargando lista de recibos...</p>;
    if (recibos.length === 0) return <p>No hay recibos registrados.</p>;

    return (
        <div className='list-container'>
            <div className='tittle-container'>
                <h2>🧾 Lista de Recibos Generados</h2>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID Recibo</th>
                        <th>Tipo Pago</th>
                        <th>Servicio (Nombre)</th>
                        <th>Tipo Servicio</th>
                        <th>Empleado</th>
                        <th>Acciones</th>
                    </tr>
                </thead> 
                <tbody>
                    {recibos.map(recibo => (
                        (recibo.id_recibo === editingId) ? (
                            // --- FILA DE EDICIÓN (FORMULARIO) ---
                            <tr key={recibo.id_recibo} className="editing-row">
                                <td>{recibo.id_recibo}</td>
                                
                                <td className="compact-select">
                                    <select name="pago_id" value={formData.pago_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Pago --</option>
                                        {pagos.map(pago => (
                                            <option key={pago.id_pago} value={pago.id_pago}>
                                                {pago.tipo_pago}
                                            </option>
                                        ))}
                                    </select>
                                </td>

                                <td className="compact-select">
                                    <select name="servicio_id" value={formData.servicio_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Servicio --</option>
                                        {servicios.map(servicio => (
                                            <option key={servicio.id_servicio} value={servicio.id_servicio}>
                                                {servicio.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </td>

                                <td>{recibo.tipo_servicio}</td> {/* El tipo no se edita, solo se muestra */}
                                
                                <td className="compact-select">
                                    <select name="rol_empleado_id" value={formData.rol_empleado_id || ''} onChange={handleFormChange} required>
                                        <option value="">-- Empleado --</option>
                                        {empleados.map(empleado => (
                                            <option key={empleado.id_rol_empleado} value={empleado.id_rol_empleado}>
                                                {empleado.nombre} {empleado.apellido}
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
                            <tr key={recibo.id_recibo}>
                                <td>{recibo.id_recibo}</td> 
                                <td>{recibo.tipo_pago}</td>
                                <td>{recibo.nombre_servicio}</td>
                                <td>{recibo.tipo_servicio}</td>
                                <td>{recibo.nombre_empleado} {recibo.apellido_empleado}</td>
                                <td>
                                    <button onClick={() => handleEdit(recibo)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDelete(recibo.id_recibo)} className="delete-button">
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

export default ReciboList;