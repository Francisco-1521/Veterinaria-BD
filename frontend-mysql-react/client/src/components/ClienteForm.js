import React, { useState, useEffect } from 'react';
import { createCliente, getMascotas } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function ClienteForm({ onClienteAdded }) {
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [curp, setCurp] = useState('');
    const [correo, setCorreo] = useState('');
    const [direccion, setDireccion] = useState('');
    const [mascota_id, setMascotaId] = useState('');

    // NUEVOS ESTADOS para los catálogos
    const [mascotas, setMascotas] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar los catálogos al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a las nuevas funciones de servicio
                const [mascotasData] = await Promise.all([
                    getMascotas()
                ]);
                
                setMascotas(mascotasData);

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
        const nuevoCliente = { 
            nombre, 
            telefono: parseInt(telefono, 10),  
            curp, 
            correo,
            direccion, 
            mascota_id: parsedMascotaId };

        try {
            await createCliente(nuevoCliente);
            alert('Cliente agregado con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setNombre('');
            setTelefono('');
            setCurp('');
            setCorreo('');
            setDireccion('');
            if (onClienteAdded) {
                onClienteAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar el cliente. Revise la consola.');
        }
    };

    if (loading) {
        return <h3>Cargando opciones de mascotas...</h3>;
    }
    
    if (mascotas.length === 0) return <h3>No se puede registrar un cliente: No hay mascotas registradas.</h3>;

    return (
        <div className="form-container"> 
            <div className="form-header"> 
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Registrar Cliente</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: Nombre */}
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre</label>
                        <input type="text" id="nombre" placeholder="Nombre completo del cliente" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>
                    
                    {/* FILA 1: telefono */}
                    <div className="form-group">
                        <label htmlFor="telefono">Telefono</label>
                        <input type="text" id="telefono" placeholder="Telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} required />
                    </div>

                    {/* FILA 2: CURP */}
                    <div className="form-group">
                        <label htmlFor="curp">CURP</label>
                        <input type="text" id="curp" placeholder="CURP" value={curp} onChange={(e) => setCurp(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: Correo */}
                    <div className="form-group">
                        <label htmlFor="correo">Correo electronico</label>
                        <input type="text" id="correo" placeholder="Coreo electronico" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Direccion */}
                    <div className="form-group">
                        <label htmlFor="peso">Direccion</label>
                        <input type="text" id="direccion" placeholder="Direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Mascota (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="mascota_id">Mascota (opcional)</label>
                        <select id="mascota_id" value={mascota_id} onChange={(e) => setMascotaId(e.target.value)}>
                            <option value="N/A">Seleccionar mascota</option>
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

export default ClienteForm;