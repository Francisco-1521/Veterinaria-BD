import React, { useState } from 'react';
import { createRaza } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function RazaForm({ onRazaAdded }) {
    // Estado para el único campo de entrada: el nombre de la raza
    const [tipoRaza, setTipoRaza] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Objeto con la data que espera tu API (solo el nombre de la raza)
        const nuevaRaza = { 
            tipoRaza 
        };

        try {
            // Llama a la función de servicio para registrar la raza
            await createRaza(nuevaRaza);
            alert('Raza agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setTipoRaza('');
            
            if (onRazaAdded) {
                onRazaAdded(); // Función para notificar que se agregó una nueva raza
            }

        } catch (error) {
            console.error("Error al guardar la raza:", error);
            alert('Error al guardar la raza. Revise la consola.');
        }
    };

    return (
        <div className="form-container"> 
            <div className="form-header">
                <div className="icon-circle">🐕</div> {/* Simulación de Icono: Puedes usar un emoji diferente */}
                <h3>Registrar Nueva Raza</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                {/* Usamos una división simple ya que solo tenemos un campo de entrada */}
                <div className="form-grid single-column"> 
                    
                    {/* Campo de Nombre de la Raza */}
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre de la Raza</label>
                        <input 
                            type="text" 
                            id="tipoRaza" 
                            placeholder="Ej. Pastor Alemán, Siamés, Canario" 
                            value={tipoRaza} 
                            onChange={(e) => setTipoRaza(e.target.value)} 
                            required 
                        />
                    </div>

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> {/* Área del botón */}
                    <button type="submit">Guardar Raza</button>
                </div>
            </form>
        </div>
    );
}

export default RazaForm;