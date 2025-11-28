import React, { useState, useEffect } from 'react';
import { createPrescripcion, getMascotas, getRolEmpleado, getMedicamento } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function PrescripcionForm({ onPrescripcionAdded }) {
    const [indicaciones, setIndicaciones] = useState('');
    const [rol_empleado_id, setRolEmpleadoId] = useState('');
    const [medicamento_id, setMedicamentoId] = useState('');
    const [mascota_id, setMascotaId] = useState('');

    // NUEVOS ESTADOS para los catálogos
    const [empleados, setEmpleados] = useState([]);
    const [medicamentos, setMedicamentos] = useState([]);
    const [mascotas, setMascotas] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar los catálogos al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a las nuevas funciones de servicio
                const [empleadosData, medicamentosData, mascotasData] = await Promise.all([
                    getRolEmpleado(),
                    getMedicamento(),
                    getMascotas()
                ]);
                
                setEmpleados(empleadosData);
                setMedicamentos(medicamentosData);
                setMascotas(mascotasData);

                // Establecer valor inicial (opcional: el primer elemento o vacío)
                if (empleadosData.length > 0) setRolEmpleadoId(empleadosData[0].id_rol_empleado);
                if (medicamentosData.length > 0) setMedicamentoId(medicamentosData[0].id_medicamento);
                if (mascotasData.length > 0) setMascotaId(mascotasData[0].id_mascota);

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar los catálogos:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir a entero, asegurando que si está vacío, sea null (para opcionales)
        const parsedEmpleadoId = rol_empleado_id ? parseInt(rol_empleado_id, 10) : null;
        const parsedMedicamentoId = medicamento_id ? parseInt(medicamento_id, 10) : null;
        const parsedMascotaId = mascota_id ? parseInt(mascota_id, 10) : null;
        
        // Objeto con la data que espera tu API
        const nuevaPrescripcion = { 
            indicaciones, 
            rol_empleado_id: parsedEmpleadoId, 
            medicamento_id: parsedMedicamentoId,
            mascota_id: parsedMascotaId };

        try {
            await createPrescripcion(nuevaPrescripcion);
            alert('Mascota agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setIndicaciones('');
            if (onPrescripcionAdded) {
                onPrescripcionAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar la prescripcion. Revise la consola.');
        }
    };

    if (loading) {
        return <h3>Cargando opciones de empleados, medicamentos y mascotas...</h3>;
    }
    
    if (empleados.length === 0) return <h3>No se puede registrar una prescripcion: No hay Empleados registrados.</h3>;
    if (medicamentos.length === 0) return <h3>No se puede registrar una prescripcion: No hay Medicamentos registradas.</h3>;
    if (mascotas.length === 0) return <h3>No se puede registrar una prescripcion: No hay Mascotas registrados.</h3>;

    return (
        <div className="form-container"> 
            <div className="form-header">
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Registrar Prescripción</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: Nombre */}
                    <div className="form-group">
                        <label htmlFor="indicaciones">Indicaciones</label>
                        <input type="text" id="indicaciones" placeholder="Indicaciones a seguir" value={indicaciones} onChange={(e) => setIndicaciones(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Especie (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="rol_empleado_id">Empleado</label>
                        <select id="rol_empleado_id" value={rol_empleado_id} onChange={(e) => setRolEmpleadoId(e.target.value)} required>
                            <option value="">Seleccionar empleado</option>
                            {empleados.map(empleado => (
                                <option key={empleado.id_rol_empleado} value={empleado.id_rol_empleado}>
                                    {empleado.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* FILA 3: Especie (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="medicamento_id">Medicamento</label>
                        <select id="medicamento_id" value={medicamento_id} onChange={(e) => setMedicamentoId(e.target.value)} required>
                            <option value="">Seleccionar medicamento</option>
                            {medicamentos.map(medicamento => (
                                <option key={medicamento.id_medicamento} value={medicamento.id_medicamento}>
                                    {medicamento.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* FILA 4: Cliente (Dropdown) - NOTA: Lo dejamos solo en la columna 1 */}
                    <div className="form-group">
                        <label htmlFor="mascota_id">Nombre de la mascota</label>
                        <select id="mascota_id" value={mascota_id} onChange={(e) => setMascotaId(e.target.value)} required>
                            <option value="">Seleccionar mascota</option>
                            {mascotas.map(mascota => (
                                <option key={mascota.id_mascota} value={mascota.id_mascota}>
                                    {mascota.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                    {/* Dejamos el segundo espacio de la fila 4 vacío para alineación */}
                    <div></div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> {/* Área del botón */}
                    <button type="submit">Guardar</button>
                </div>
            </form>
        </div>
    );
}

export default PrescripcionForm;