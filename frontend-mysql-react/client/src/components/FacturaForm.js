import React, { useState, useEffect } from 'react';
import { createFactura, getClientes } from '../services/veterinariaService'; 
import './MascotaForm.css'; // Reutilizamos el CSS genérico

// --- Funciones de Utilidad para Fecha y Hora (Reutilizadas) ---
const generateDateOptions = () => {
    const options = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const isoDate = date.toISOString().split('T')[0]; 
        const displayDate = date.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
        options.push({ value: isoDate, label: displayDate });
    }
    return options;
};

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
function FacturaForm({ onFacturaAdded }) {
    const dateOptions = generateDateOptions();
    const timeOptions = generateTimeOptions();
    
    // ESTADOS para los campos
    const [cliente_id, setClienteId] = useState('');
    const [impuesto, setImpuesto] = useState('');
    const [total, setTotal] = useState('');
    const [fecha, setFecha] = useState(dateOptions[0].value); 
    const [hora, setHora] = useState(timeOptions[
        timeOptions.findIndex(opt => opt.value === new Date().toTimeString().slice(0, 5))
    ]?.value || timeOptions[0].value);
    
    // ESTADOS para el catálogo del dropdown
    const [clientes, setClientes] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar el catálogo de clientes
    useEffect(() => {
        async function loadCatalogs() {
            try {
                const clientesData = await getClientes();
                setClientes(clientesData);

                if (clientesData.length > 0) {
                    setClienteId(clientesData[0].id_cliente);
                }
                setLoading(false);
            } catch (error) {
                console.error("Error al cargar el catálogo de clientes:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir a tipos numéricos
        const parsedClienteId = cliente_id ? parseInt(cliente_id, 10) : null;
        const parsedImpuesto = impuesto ? parseFloat(impuesto) : null;
        const parsedTotal = total ? parseFloat(total) : null;
        
        // Combina fecha y hora (aunque el backend las separa, aquí se envían juntas)
        const fechaHoraCompleta = `${fecha}T${hora}:00`; 
        
        const nuevaFactura = { 
            cliente_id: parsedClienteId, 
            impuesto: parsedImpuesto, 
            total: parsedTotal, 
            fecha_hora_completa: fechaHoraCompleta // Usamos un nombre único para evitar confusión
        };

        try {
            await createFactura(nuevaFactura);
            alert('Factura registrada con éxito!');
            
            setImpuesto('');
            setTotal('');
            
            if (clientes.length > 0) setClienteId(clientes[0].id_cliente);
            if (onFacturaAdded) onFacturaAdded();

        } catch (error) {
            console.error("Error al guardar la factura:", error);
            alert('Error al guardar la factura. Revise la consola.');
        }
    };

    if (loading) return <h3>Cargando opciones de clientes...</h3>;
    if (clientes.length === 0) return <h3>No se puede facturar: No hay Clientes registrados.</h3>;

    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">💲</div> 
                <h3>Registrar Nueva Factura</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Cliente Asociado (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="cliente_id">Cliente</label>
                        <select id="cliente_id" value={cliente_id} onChange={(e) => setClienteId(e.target.value)} required>
                            <option value="">Seleccionar cliente</option>
                            {clientes.map(cliente => (
                                <option key={cliente.id_cliente} value={cliente.id_cliente}>
                                    {cliente.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* FILA 1: Impuesto */}
                    <div className="form-group">
                        <label htmlFor="impuesto">Impuesto ($)</label>
                        <input type="number" id="impuesto" placeholder="0.00" value={impuesto} onChange={(e) => setImpuesto(e.target.value)} required min="0" step="0.01" />
                    </div>
                    
                    {/* FILA 2: Total */}
                    <div className="form-group">
                        <label htmlFor="total">Total ($)</label>
                        <input type="number" id="total" placeholder="0.00" value={total} onChange={(e) => setTotal(e.target.value)} required min="0" step="0.01" />
                    </div>

                    {/* FILA 2: Fecha */}
                    <div className="form-group">
                        <label htmlFor="fecha">Fecha</label>
                        <select id="fecha" value={fecha} onChange={(e) => setFecha(e.target.value)} required>
                            {dateOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                        </select>
                    </div>
                    
                    {/* FILA 3: Hora */}
                    <div className="form-group">
                        <label htmlFor="hora">Hora</label>
                        <select id="hora" value={hora} onChange={(e) => setHora(e.target.value)} required>
                            {timeOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                        </select>
                    </div>

                    <div></div> {/* Espacio vacío para la cuadrícula */}

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Generar Factura</button>
                </div>
            </form>
        </div>
    );
}

export default FacturaForm;