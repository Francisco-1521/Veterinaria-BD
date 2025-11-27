import React, { useState, useEffect } from 'react';
import { createEspecie, getRaza } from '../services/veterinariaService'; 
import './MascotaForm.css'; // Reutilizamos el CSS genérico

function EspecieForm({ onEspecieAdded }) {
    // ESTADOS para los campos
    const [tipoEspecie, setTipoEspecie] = useState(''); // Ejemplo: 'Perro', 'Gato', 'Ave'
    const [raza_id, setRazaId] = useState('');       // ID de la raza asociada (dropdown)

    // ESTADOS para el catálogo del dropdown
    const [razas, setRazas] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar el catálogo de razas al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a la función de servicio para obtener las razas disponibles
                const razasData = await getRaza();
                
                setRazas(razasData);

                // Establecer valor inicial (opcional: el primer elemento o vacío)
                if (razasData.length > 0) {
                    setRazaId(razasData[0].id_raza);
                }

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar el catálogo de razas:", error);
                setLoading(false);
            }
        }
        loadCatalogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Convertir ID a tipo numérico, asegurando que si está vacío, sea null
        const parsedRazaId = raza_id ? parseInt(raza_id, 10) : null;
        
        // Objeto con la data que espera tu API
        const nuevaEspecie = { 
            tipoEspecie, 
            raza_id: parsedRazaId 
        };

        try {
            // Llama a la función de servicio para crear la especie
            await createEspecie(nuevaEspecie);
            alert('Especie agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setTipoEspecie('');
            
            // Volver a seleccionar la primera raza después de guardar
            if (razas.length > 0) {
                setRazaId(razas[0].id_raza);
            }
            
            if (onEspecieAdded) {
                onEspecieAdded(); // Función para recargar la lista de especies
            }

        } catch (error) {
            console.error("Error al guardar la especie:", error);
            alert('Error al guardar la especie. Revise la consola.');
        }
    };

    // Muestra estado de carga
    if (loading) {
        return <h3>Cargando opciones de razas...</h3>;
    }
    
    // Muestra mensaje si no hay razas para asignar la especie
    if (razas.length === 0) return <h3>No se puede registrar una especie: No hay Razas registradas.</h3>;

    return (
        <div className="form-container">
            <div className="form-header">
                <div className="icon-circle">🐾</div> 
                <h3>Registrar Nueva Especie</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    
                    {/* FILA 1: Tipo de Especie */}
                    <div className="form-group">
                        <label htmlFor="tipoEspecie">Tipo de Especie</label>
                        <input type="text" id="tipoEspecie" placeholder="Ej. Perro, Gato, Ave" value={tipoEspecie} onChange={(e) => setTipoEspecie(e.target.value)} required />
                    </div>
                    
                    {/* FILA 1: Raza Asociada (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="raza_id">Raza Asociada</label>
                        <select id="raza_id" value={raza_id} onChange={(e) => setRazaId(e.target.value)} required>
                            <option value="">Seleccionar raza</option>
                            {razas.map(raza => (
                                <option 
                                    key={raza.id_raza} 
                                    value={raza.id_raza}>
                                    {raza.tipoRaza} 
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div></div> {/* Espacio vacío para la cuadrícula */}
                    <div></div> {/* Espacio vacío para la cuadrícula */}

                </div> {/* Fin de form-grid */}
                
                <div className="submit-area"> 
                    <button type="submit">Guardar Especie</button>
                </div>
            </form>
        </div>
    );
}

export default EspecieForm;