import React, { useState } from 'react';
import { createMedicamento } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function MedicamentoForm({ onMedicamentoAdded }) {
    const [nombre, setNombre] = useState('');
    const [presentacion, setPresentacion] = useState('');
    const [dosis, setDosis] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Objeto con la data que espera tu API
        const nuevoMedicamento = { 
            nombre,  
            presentacion, 
            dosis };

        try {
            await createMedicamento(nuevoMedicamento);
            alert('Medicamento agregado con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setNombre('');
            setPresentacion('');
            setDosis('');
            if (onMedicamentoAdded) {
                onMedicamentoAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar el medicamento. Revise la consola.');
        }
    };

    return (
        <div className="form-container"> {/* ⭐ Contenedor principal con estilo */}
            <div className="form-header"> {/* ⭐ Encabezado con icono */}
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Agregar Medicamento Nuevo</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* ⭐ La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: Nombre */}
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre</label>
                        <input type="text" id="nombre" placeholder="Nombre del medicamento" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: Edad */}
                    <div className="form-group">
                        <label htmlFor="presentacion">Presentación</label>
                        <input type="text" id="presentacion" placeholder="Presentación (ej. tabletas, capsulas, etc.)" value={presentacion} onChange={(e) => setPresentacion(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: RUAC */}
                    <div className="form-group">
                        <label htmlFor="dosis">Dosis</label>
                        <input type="text" id="dosis" placeholder="Dosis del medicamento" value={dosis} onChange={(e) => setDosis(e.target.value)} required />
                    </div>
                    
                    {/* Dejamos el segundo espacio de la fila 4 vacío para alineación */}
                    <div></div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> {/* ⭐ Área del botón */}
                    <button type="submit">Guardar</button>
                </div>
            </form>
        </div>
    );
}

export default MedicamentoForm;