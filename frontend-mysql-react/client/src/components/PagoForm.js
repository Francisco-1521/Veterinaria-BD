import React, { useState } from 'react';
import { createPago } from '../services/veterinariaService'; 
import './MascotaForm.css';

// --- Funciones de Utilidad para Fecha y Hora ---

// Genera una lista de las últimas 7 fechas (hoy y los 6 días anteriores)
const generateDateOptions = () => {
    const options = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        // Formato YYYY-MM-DD para fácil manejo en el backend
        const isoDate = date.toISOString().split('T')[0]; 
        // Formato legible para el usuario (ej. 23/11/2025)
        const displayDate = date.toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit' 
        });

        options.push({ value: isoDate, label: displayDate });
    }
    return options;
};

// Genera opciones de hora en intervalos de 30 minutos (ej. 09:00, 09:30, ...)
const generateTimeOptions = () => {
    const options = [];
    for (let h = 0; h < 24; h++) {
        for (let m = 0; m < 60; m += 30) {
            const hour = h.toString().padStart(2, '0');
            const minute = m.toString().padStart(2, '0');
            const time = `${hour}:${minute}`;
            options.push({ value: time, label: time });
        }
    }
    return options;
};

// --- Componente Principal ---

function PagoForm({ onPagoAdded }) {
    // Inicializa las opciones de fecha y hora
    const dateOptions = generateDateOptions();
    const timeOptions = generateTimeOptions();

    // ESTADOS para los campos
    const [monto, setMonto] = useState('');
    const [tipo_pago, setTipoPago] = useState('');
    // Inicializa fecha y hora con el valor actual o el primer valor de la lista
    const [fecha, setFecha] = useState(dateOptions[0].value); 
    const [hora, setHora] = useState(timeOptions[
        timeOptions.findIndex(opt => opt.value === new Date().toTimeString().slice(0, 5))
    ]?.value || timeOptions[0].value);


    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir Monto a tipo numérico
        const parsedMonto = monto ? parseFloat(monto) : null;
        
        // Combina fecha y hora en un solo timestamp o cadena (Formato ISO)
        // Ejemplo: "2025-11-23T14:30:00.000Z"
        const fechaHoraCompleta = `${fecha}T${hora}:00`; 
        
        // Objeto con la data que espera tu API
        const nuevoPago = { 
            monto: parsedMonto, 
            tipo_pago, 
            fecha_pago: fechaHoraCompleta // Nombre que usaría el backend si combina fecha y hora
        };

        try {
            await createPago(nuevoPago);
            alert('Pago registrado con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setMonto('');
            setTipoPago('');
            // No reseteamos fecha/hora, se quedan con el valor actual o el inicial

            if (onPagoAdded) {
                onPagoAdded(); // Función para recargar la lista de pagos
            }

        } catch (error) {
            console.error("Error al guardar el pago:", error);
            alert('Error al guardar el pago. Revise la consola.');
        }
    };

    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">💲</div> 
                <h3>Registrar Pago</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Monto */}
                    <div className="form-group">
                        <label htmlFor="monto">Monto ($)</label>
                        <input type="number" id="monto" placeholder="0.00" value={monto} onChange={(e) => setMonto(e.target.value)} required min="0" step="0.01" />
                    </div>

                    {/* FILA 1: Tipo de Pago */}
                    <div className="form-group">
                        <label htmlFor="tipo_pago">Tipo de Pago</label>
                        <select id="tipo_pago" value={tipo_pago} onChange={(e) => setTipoPago(e.target.value)} required>
                            <option value="">Seleccionar tipo</option>
                            <option value="Efectivo">Efectivo</option>
                            <option value="Tarjeta">Tarjeta de Crédito/Débito</option>
                            <option value="Transferencia">Transferencia Bancaria</option>
                        </select>
                    </div>
                    
                    {/* FILA 2: Fecha */}
                    <div className="form-group">
                        <label htmlFor="fecha">Fecha</label>
                        <select id="fecha" value={fecha} onChange={(e) => setFecha(e.target.value)} required>
                            {dateOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    {/* FILA 2: Hora */}
                    <div className="form-group">
                        <label htmlFor="hora">Hora</label>
                        <select id="hora" value={hora} onChange={(e) => setHora(e.target.value)} required>
                            {timeOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Guardar Pago</button>
                </div>
            </form>
        </div>
    );
}

export default PagoForm;