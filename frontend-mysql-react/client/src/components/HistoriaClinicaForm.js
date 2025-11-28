import React, { useState, useEffect } from 'react';
import { createHistoriaClinica, getMascotas } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function HistoriaClinicaForm({ onHistoriaClinicaAdded }) {
    const [observaciones, setObservaciones] = useState('');
    const [mascota_id, setMascotaId] = useState('');

    // NUEVOS ESTADOS para los catálogos
    const [mascotas, setMascota] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar los catálogos al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a las nuevas funciones de servicio
                const [mascotaData] = await Promise.all([
                    getMascotas()
                ]);
                
                setMascota(mascotaData);

                // Establecer valor inicial (opcional: el primer elemento o vacío)
                if (mascotaData.length > 0) setMascotaId(mascotaData[0].id_mascota);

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
        const parsedMascotaId = mascota_id ? parseInt(mascota_id, 10) : null;
        
        // Objeto con la data que espera tu API
        const nuevaHistoriaClinica = {  
            observaciones,   
            mascota_id: parsedMascotaId };

        try {
            await createHistoriaClinica(nuevaHistoriaClinica);
            alert('Historia clinica de la mascota agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setObservaciones('');
            if (onHistoriaClinicaAdded) {
                onHistoriaClinicaAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar la historia clinica de la mascota. Revise la consola.');
        }
    };

    if (loading) {
        return <h3>Cargando opciones de mascotas...</h3>;
    }
    
    if (mascotas.length === 0) return <h3>No se puede registrar una historia clinica: No hay mascotas registrados.</h3>;

    return (
        <div className="form-container"> 
            <div className="form-header"> 
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Registrar Historia Clinica</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: especialidad */}
                    <div className="form-group">
                        <label htmlFor="especialidad">Observaciones</label>
                        <input type="text" id="observaciones" placeholder="Observaciones de la mascota" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Nombre de la mascota (Dropdown) */}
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

export default HistoriaClinicaForm;