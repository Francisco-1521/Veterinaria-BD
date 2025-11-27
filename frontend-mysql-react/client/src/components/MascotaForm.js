import React, { useState, useEffect } from 'react';
import { createMascota, getClientes, getEspecies } from '../services/veterinariaService'; 
import './MascotaForm.css'; 

function MascotaForm({ onMascotaAdded }) {
    const [nombre, setNombre] = useState('');
    const [sexo, setSexo] = useState('');
    const [edad, setEdad] = useState('');
    const [ruac, setRuac] = useState('');
    const [peso, setPeso] = useState('');
    const [cliente_id, setClienteId] = useState('');
    const [especie_id, setEspecieId] = useState('');

    // NUEVOS ESTADOS para los catálogos
    const [clientes, setClientes] = useState([]);
    const [especies, setEspecies] = useState([]);
    const [loading, setLoading] = useState(true);

    // useEffect para cargar los catálogos al iniciar el componente
    useEffect(() => {
        async function loadCatalogs() {
            try {
                // Llama a las nuevas funciones de servicio
                const [clientesData, especiesData] = await Promise.all([
                    getClientes(),
                    getEspecies()
                ]);
                
                setClientes(clientesData);
                setEspecies(especiesData);

                // Establecer valor inicial (opcional: el primer elemento o vacío)
                if (clientesData.length > 0) setClienteId(clientesData[0].id_cliente);
                if (especiesData.length > 0) setEspecieId(especiesData[0].id_especie);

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
        const parsedClienteId = cliente_id ? parseInt(cliente_id, 10) : null;
        const parsedEspecieId = especie_id ? parseInt(especie_id, 10) : null;

        // 2. Convertir Peso a float/double, o null si está vacío
        const parsedPeso = peso ? parseFloat(peso) : null;
        
        // Objeto con la data que espera tu API
        const nuevaMascota = { 
            nombre, 
            sexo, 
            edad: parseInt(edad, 10), 
            ruac, 
            peso: parsedPeso, 
            cliente_id: parsedClienteId, 
            especie_id: parsedEspecieId };

        try {
            await createMascota(nuevaMascota);
            alert('Mascota agregada con éxito!');
            
            // Limpiar formulario y notificar al componente padre
            setNombre('');
            setSexo('');
            setEdad('');
            setRuac('');
            setPeso('');
            if (onMascotaAdded) {
                onMascotaAdded(); // Función para recargar la lista de mascotas
            }

        } catch (error) {
            alert('Error al guardar la mascota. Revise la consola.');
        }
    };

    if (loading) {
        return <h3>Cargando opciones de clientes y especies...</h3>;
    }
    
    if (clientes.length === 0) return <h3>No se puede registrar una mascota: No hay Clientes registrados.</h3>;
    if (especies.length === 0) return <h3>No se puede registrar una mascota: No hay Especies registradas.</h3>;

    return (
        <div className="form-container"> 
            <div className="form-header"> 
                <div className="icon-circle">🐾</div> {/* Simulación de Icono */}
                <h3>Registrar Mascota</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid"> {/* La cuadrícula de 2 columnas */}
                    
                    {/* FILA 1: Nombre */}
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre</label>
                        <input type="text" id="nombre" placeholder="Nombre de la mascota" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>
                    
                    {/* FILA 1: Sexo */}
                    <div className="form-group">
                        <label htmlFor="sexo">Sexo</label>
                        <select id="sexo" value={sexo} onChange={(e) => setSexo(e.target.value)} required>
                            <option value="">Seleccionar sexo</option>
                            <option value="Macho">Macho</option>
                            <option value="Hembra">Hembra</option>
                        </select>
                    </div>

                    {/* FILA 2: Edad */}
                    <div className="form-group">
                        <label htmlFor="edad">Edad (años)</label>
                        <input type="number" id="edad" placeholder="" value={edad} onChange={(e) => setEdad(e.target.value)} required />
                    </div>
                    
                    {/* FILA 2: RUAC */}
                    <div className="form-group">
                        <label htmlFor="ruac">RUAC</label>
                        <input type="text" id="ruac" placeholder="Registro Único" value={ruac} onChange={(e) => setRuac(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Peso */}
                    <div className="form-group">
                        <label htmlFor="peso">Peso (kg)</label>
                        <input type="number" id="peso" placeholder="" value={peso} onChange={(e) => setPeso(e.target.value)} required />
                    </div>
                    
                    {/* FILA 3: Especie (Dropdown) */}
                    <div className="form-group">
                        <label htmlFor="especie_id">Especie</label>
                        <select id="especie_id" value={especie_id} onChange={(e) => setEspecieId(e.target.value)} required>
                            <option value="">Seleccionar especie</option>
                            {especies.map(especie => (
                                <option key={especie.id_especie} value={especie.id_especie}>
                                    {especie.tipoEspecie}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* FILA 4: Cliente (Dropdown) - NOTA: Lo dejamos solo en la columna 1 */}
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

export default MascotaForm;