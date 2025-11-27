import React, { useState, useEffect } from 'react';
import { createCita, getClientes, getMascotas, getServicioMedico } from '../services/veterinariaService'; 
import './MascotaForm.css'; // Reutilizamos el CSS genérico

const generateDateOptions = () => {
    const options = [];
    const today = new Date();
    // Generamos fechas (últimos 7 días) para registrar atenciones pasadas
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const isoDate = date.toISOString().split('T')[0]; 
        const displayDate = date.toLocaleDateString('es-ES', { weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' });
        options.push({ value: isoDate, label: displayDate });
    }
    return options;
};

const generateTimeOptions = () => {
    const options = [];
    for (let h = 9; h <= 19; h++) {
        for (let m = 0; m < 60; m += 30) {
            if (h === 19 && m > 30) continue; 
            const hour = h.toString().padStart(2, '0');
            const minute = m.toString().padStart(2, '0');
            const time = `${hour}:${minute}`;
            options.push({ value: time, label: time });
        }
    }
    return options;
};

// --- Componente Principal ---
function CitaForm({ onCitaAdded }) {
    const dateOptions = generateDateOptions();
    const timeOptions = generateTimeOptions();
    
    // ESTADOS para los campos
    const [cliente_id, setClienteId] = useState('');
    const [mascota_id, setMascotaId] = useState('');
    const [servicio_medico_id, setServicioMedicoId] = useState(''); // El detalle del servicio
    const [fecha, setFecha] = useState(dateOptions[0].value); 
    const [hora, setHora] = useState(timeOptions[0].value);
    
    // ESTADOS para los catálogos
    const [clientes, setClientes] = useState([]);
    const [mascotas, setMascotas] = useState([]);
    const [serviciosMedicos, setServiciosMedicos] = useState([]);
    const [loading, setLoading] = useState(true);

    //  useEffect para cargar todos los catálogos
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Hacemos las peticiones en paralelo para optimizar la carga
                const [clientesData, mascotasData, serviciosMedicosData] = await Promise.all([
                    getClientes(),
                    getMascotas(),
                    getServicioMedico() // Asume que tienes un GET para la tabla servicio_medico
                ]);
                
                setClientes(clientesData);
                setMascotas(mascotasData);
                setServiciosMedicos(serviciosMedicosData);

                // Establecer valores iniciales
                if (clientesData.length > 0) setClienteId(clientesData[0].id_cliente);
                if (mascotasData.length > 0) setMascotaId(mascotasData[0].id_mascota);
                if (serviciosMedicosData.length > 0) setServicioMedicoId(serviciosMedicosData[0].id_servicio_medico);
                
                setLoading(false);
            } catch (error) {
                console.error("Error al cargar los catálogos para la atención médica:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Conversión a tipos numéricos
        const parsedClienteId = cliente_id ? parseInt(cliente_id, 10) : null;
        const parsedMascotaId = mascota_id ? parseInt(mascota_id, 10) : null;
        const parsedServicioMedicoId = servicio_medico_id ? parseInt(servicio_medico_id, 10) : null;
        
        // Combina fecha y hora 
        const fechaHoraCompleta = `${fecha}T${hora}:00`; 
        
        const nuevaCita = { 
            cliente_id: parsedClienteId, 
            mascota_id: parsedMascotaId, 
            servicio_medico_id: parsedServicioMedicoId,
            fecha_hora_completa: fechaHoraCompleta
        };

        try {
            await createCita(nuevaCita);
            alert('Atención médica registrada con éxito!');
            
            // Volver a establecer los IDs iniciales después de guardar
            if (clientes.length > 0) setClienteId(clientes[0].id_cliente);
            if (mascotas.length > 0) setMascotaId(mascotas[0].id_mascota);
            if (serviciosMedicos.length > 0) setServicioMedicoId(serviciosMedicos[0].id_servicio_medico);
            
            if (onCitaAdded) onCitaAdded();

        } catch (error) {
            console.error("Error al guardar la cita/atención:", error);
            alert('Error al guardar la cita/atención. Revise la consola.');
        }
    };

    if (loading) return <h3>Cargando opciones...</h3>;
    
    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">🩺</div> 
                <h3>Registrar Atención Médica (Cita)</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Mascota */}
                    <div className="form-group">
                        <label htmlFor="mascota_id">Mascota</label>
                        <select id="mascota_id" value={mascota_id} onChange={(e) => setMascotaId(e.target.value)} required>
                            {mascotas.map(m => (<option key={m.id_mascota} value={m.id_mascota}>{m.nombre}</option>))}
                        </select>
                    </div>

                    {/* FILA 1: Cliente */}
                    <div className="form-group">
                        <label htmlFor="cliente_id">Cliente Asociado</label>
                        <select id="cliente_id" value={cliente_id} onChange={(e) => setClienteId(e.target.value)} required>
                            {clientes.map(c => (<option key={c.id_cliente} value={c.id_cliente}>{c.nombre}</option>))}
                        </select>
                    </div>
                    
                    {/* FILA 2: Servicio Médico (Detalle) */}
                    <div className="form-group">
                        <label htmlFor="servicio_medico_id">Detalle de Servicio</label>
                        <select id="servicio_medico_id" value={servicio_medico_id} onChange={(e) => setServicioMedicoId(e.target.value)} required>
                            {serviciosMedicos.map(sm => (
                                <option key={sm.id_servicio_medico} value={sm.id_servicio_medico}>
                                    {sm.tipo_servicio} ({sm.especificacion.substring(0, 20)}...)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div></div> {/* Espacio vacío */}

                    {/* FILA 3: Fecha */}
                    <div className="form-group">
                        <label htmlFor="fecha">Fecha de Atención</label>
                        <select id="fecha" value={fecha} onChange={(e) => setFecha(e.target.value)} required>
                            {dateOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                        </select>
                    </div>
                    
                    {/* FILA 3: Hora */}
                    <div className="form-group">
                        <label htmlFor="hora">Hora de Atención</label>
                        <select id="hora" value={hora} onChange={(e) => setHora(e.target.value)} required>
                            {timeOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                        </select>
                    </div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Registrar Atención</button>
                </div>
            </form>
        </div>
    );
}

export default CitaForm;