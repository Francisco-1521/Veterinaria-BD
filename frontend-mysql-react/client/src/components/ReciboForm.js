import React, { useState, useEffect } from 'react';
import { createRecibo, getPago, getServicio, getRolEmpleado } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

// --- Componente Principal ---
function ReciboForm({ onReciboAdded }) {
    
    // ESTADOS para los campos
    const [pago_id, setPagoId] = useState('');
    const [servicio_id, setServicioId] = useState('');
    const [rol_empleado_id, setRolEmpleadoId] = useState('');
    
    // ESTADOS para los catálogos
    const [pagos, setPagos] = useState([]);
    const [servicios, setServicios] = useState([]);
    const [empleados, setEmpleados] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar todos los catálogos
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Hacemos las peticiones en paralelo para optimizar la carga
                const [pagosData, serviciosData, empleadosData] = await Promise.all([
                    getPago(),      // Necesitas implementar esta función
                    getServicio(),  // Necesitas implementar esta función
                    getRolEmpleado() // Asumido de la petición anterior
                ]);
                
                setPagos(pagosData);
                setServicios(serviciosData);
                setEmpleados(empleadosData);

                // Establecer valores iniciales
                if (pagosData.length > 0) setPagoId(pagosData[0].id_pago);
                if (serviciosData.length > 0) setServicioId(serviciosData[0].id_servicio);
                if (empleadosData.length > 0) setRolEmpleadoId(empleadosData[0].id_rol_empleado);
                
                setLoading(false);
            } catch (error) {
                console.error("Error al cargar los catálogos para el recibo:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Conversión a tipos numéricos
        const parsedPagoId = pago_id ? parseInt(pago_id, 10) : null;
        const parsedServicioId = servicio_id ? parseInt(servicio_id, 10) : null;
        const parsedEmpleadoId = rol_empleado_id ? parseInt(rol_empleado_id, 10) : null;
        
        const nuevoRecibo = { 
            pago_id: parsedPagoId, 
            servicio_id: parsedServicioId, 
            rol_empleado_id: parsedEmpleadoId
        };

        try {
            await createRecibo(nuevoRecibo);
            alert('Recibo de atención registrado con éxito!');
            
            // Reestablecer IDs iniciales (opcional)
            if (pagos.length > 0) setPagoId(pagos[0].id_pago);
            if (servicios.length > 0) setServicioId(servicios[0].id_servicio);
            if (empleados.length > 0) setRolEmpleadoId(empleados[0].id_rol_empleado);
            
            if (onReciboAdded) onReciboAdded();

        } catch (error) {
            console.error("Error al guardar el recibo:", error);
            alert('Error al guardar el recibo. Revise la consola.');
        }
    };

    if (loading) return <h3>Cargando opciones de recibo...</h3>;
    
    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">📄</div> 
                <h3>Generar Recibo de Servicio</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Pago ID */}
                    <div className="form-group">
                        <label htmlFor="pago_id">Pago Asociado</label>
                        <select id="pago_id" value={pago_id} onChange={(e) => setPagoId(e.target.value)} required>
                            {pagos.map(p => (
                                <option key={p.tipo_pago} value={p.id_pago}>
                                    ID: {p.id_pago} | {p.tipo_pago} (${p.monto || '0.00'})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* FILA 1: Servicio ID */}
                    <div className="form-group">
                        <label htmlFor="servicio_id">Servicio Realizado</label>
                        <select id="servicio_id" value={servicio_id} onChange={(e) => setServicioId(e.target.value)} required>
                            {servicios.map(s => (
                                <option key={s.id_servicio} value={s.id_servicio}>
                                    ID Servicio: {s.id_servicio} ({s.tipo || 'Sin nombre'})
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    {/* FILA 2: Empleado ID */}
                    <div className="form-group">
                        <label htmlFor="rol_empleado_id">Empleado que Genera</label>
                        <select id="rol_empleado_id" value={rol_empleado_id} onChange={(e) => setRolEmpleadoId(e.target.value)} required>
                            {empleados.map(e => (
                                <option key={e.id_rol_empleado} value={e.id_rol_empleado}>
                                    {e.nombre} ({e.puesto})
                                </option>
                            ))}
                        </select>
                    </div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Guardar Recibo</button>
                </div>
            </form>
        </div>
    );
}

export default ReciboForm;