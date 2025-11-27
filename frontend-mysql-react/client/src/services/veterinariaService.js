import axios from 'axios';

// URL base de tu API de Node.js/Express
const API_URL = 'http://localhost:3001'; 

// MASCOTAS
export const createMascota = async (mascotaData) => {
    try {
        const response = await axios.post(`${API_URL}/mascota`, mascotaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al crear la mascota:", error);
        throw error; 
    }
};
export const getMascotas = async () => {
    try {
        // Llama al endpoint que definiste en tu backend
        const response = await axios.get(`${API_URL}/mascota`); 
        // Retorna los datos (el array de mascotas)
        return response.data; 
    } catch (error) {
        console.error("Error al obtener las mascotas:", error);
        // Si hay un error, devolvemos un array vacío para evitar que el frontend falle
        return []; 
    }
};
export const updateMascota = async (id, mascotaData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/mascota/${id}`, mascotaData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la mascota:", error);
        throw error; 
    }
};

// CITA
export const getCitas = async () => {
    try {
        // Llama al endpoint que definiste en tu backend
        const response = await axios.get(`${API_URL}/cita`); 
        // Retorna los datos (el array de mascotas)
        return response.data; 
    } catch (error) {
        console.error("Error al obtener las citas:", error);
        // Si hay un error, devolvemos un array vacío para evitar que el frontend falle
        return []; 
    }
};
export const updateCita = async (id, updatedData) => {
    try {
        const response = await axios.put(`${API_URL}/cita/${id}`, updatedData);
        return response.data;
    } catch (error) {
        console.error(`Error al actualizar la cita con ID ${id}:`, error);
        throw error;
    }
};
export const createCita = async (citaData) => {
    try {
        const response = await axios.post(`${API_URL}/cita`, citaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar la cita:", error);
        throw error; 
    }
};

// CLIENTE
export const getClientes = async () => {
    try {
        const response = await axios.get(`${API_URL}/cliente`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de clientes:", error);
        return []; 
    }
};
export const updateCliente = async (id, updatedData) => {
    try {
        const response = await axios.put(`${API_URL}/cliente/${id}`, updatedData);
        return response.data;
    } catch (error) {
        console.error(`Error al actualizar el cliente con ID ${id}:`, error);
        throw error;
    }
};
export const createCliente = async (clienteData) => {
    try {
        const response = await axios.post(`${API_URL}/cliente`, clienteData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al crear al cliente:", error);
        throw error; 
    }
};

// ESPECIALIDAD VETERINARIO
export const createEspecialidadVeterinario = async (especialidadVeterinarioData) => {
    try {
        const response = await axios.post(`${API_URL}/especialidad_veterinario`, especialidadVeterinarioData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al crear especialidad del veterinario:", error);
        throw error; 
    }
};
export const getEspecialidadVeterinario = async () => {
    try {
        // Llama al endpoint que definiste en tu backend
        const response = await axios.get(`${API_URL}/especialidad_veterinario`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener las especialidad de los veterinarios:", error);
        // Si hay un error, devolvemos un array vacío para evitar que el frontend falle
        return []; 
    }
};
export const updateEspecialidadVeterinario = async (id, especialidadVeterinarioData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/especialidad_veterinario/${id}`, especialidadVeterinarioData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la especialidad del veterinario:", error);
        throw error; 
    }
};

// ESPECIE
export const getEspecies = async () => {
    try {
        const response = await axios.get(`${API_URL}/especies`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de especies:", error);
        return []; 
    }
};
export const createEspecie = async (especieData) => {
    try {
        const response = await axios.post(`${API_URL}/especie`, especieData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar la especie:", error);
        throw error; 
    }
};
export const updateEspecie = async (id, especiesData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/especie/${id}`, especiesData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la especie:", error);
        throw error; 
    }
};

// FACTURA
export const createFactura = async (facturaData) => {
    try {
        const response = await axios.post(`${API_URL}/factura`, facturaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar la factura:", error);
        throw error; 
    }
};
export const getFactura = async () => {
    try {
        // Llama al endpoint que definiste en tu backend
        const response = await axios.get(`${API_URL}/factura`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener las facturas:", error);
        // Si hay un error, devolvemos un array vacío para evitar que el frontend falle
        return []; 
    }
};
export const updateFactura = async (id, facturaData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/factura/${id}`, facturaData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la factura:", error);
        throw error; 
    }
};

//HISTORIA CLINICA
export const createHistoriaClinica = async (historiaClinicaData) => {
    try {
        const response = await axios.post(`${API_URL}/historia_clinica`, historiaClinicaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al crear la historia clinica de la mascota:", error);
        throw error; 
    }
};
export const getHistoriaClinica = async () => {
    try {
        // Llama al endpoint que definiste en tu backend
        const response = await axios.get(`${API_URL}/historia_clinica`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener las historias clinicas:", error);
        // Si hay un error, devolvemos un array vacío para evitar que el frontend falle
        return []; 
    }
};
export const updateHistoriaClinica = async (id, historiaClinicaData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/historia_clinica/${id}`, historiaClinicaData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la historia clinica:", error);
        throw error; 
    }
};

// MEDICAMENTO
export const getMedicamento = async () => {
    try {
        const response = await axios.get(`${API_URL}/medicamento`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de medicamentos:", error);
        return []; 
    }
};
export const createMedicamento = async (medicamentoData) => {
    try {
        const response = await axios.post(`${API_URL}/medicamento`, medicamentoData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar el medicamento:", error);
        throw error; 
    }
};
export const updateMedicamento = async (id, medicamentoData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/medicamento/${id}`, medicamentoData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el medicamento:", error);
        throw error; 
    }
};

// PAGO
export const createPago = async (pagoData) => {
    try {
        const response = await axios.post(`${API_URL}/pago`, pagoData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar el pago:", error);
        throw error; 
    }
};
export const getPago = async () => {
    try {
        const response = await axios.get(`${API_URL}/pago`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de pagos:", error);
        return []; 
    }
};
export const updatePago = async (id, pagoData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/pago/${id}`, pagoData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el pago:", error);
        throw error; 
    }
};


// PRESCRIPCION
export const createPrescripcion = async (prescripcionData) => {
    try {
        const response = await axios.post(`${API_URL}/prescripcion`, prescripcionData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar la prescripcion:", error);
        throw error; 
    }
};
export const getPrescripcion = async () => {
    try {
        const response = await axios.get(`${API_URL}/prescripcion`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de prescripciones:", error);
        return []; 
    }
};
export const updatePrescripcion = async (id, prescripcionData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/prescripcion/${id}`, prescripcionData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la prescripcion:", error);
        throw error; 
    }
};

// RAZA
export const createRaza = async (razaData) => {
    try {
        const response = await axios.post(`${API_URL}/raza`, razaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar la raza:", error);
        throw error; 
    }
};
export const getRaza = async () => {
    try {
        const response = await axios.get(`${API_URL}/raza`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de razas:", error);
        return []; 
    }
};
export const updateRaza = async (id, razaData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/raza/${id}`, razaData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar la raza:", error);
        throw error; 
    }
};

// RECIBO
export const createRecibo = async (reciboData) => {
    try {
        const response = await axios.post(`${API_URL}/recibo`, reciboData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar el recibo:", error);
        throw error; 
    }
};
export const getRecibo = async () => {
    try {
        const response = await axios.get(`${API_URL}/recibo`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de recibos:", error);
        return []; 
    }
};
export const updateRecibo = async (id, reciboData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/recibo/${id}`, reciboData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el recibo:", error);
        throw error; 
    }
};

// ROL EMPLEADO
export const getRolEmpleado = async () => {
    try {
        const response = await axios.get(`${API_URL}/rol_empleado`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de empleados:", error);
        return []; 
    }
};
export const createRolEmpleado = async (rolEmpleadoData) => {
    try {
        const response = await axios.post(`${API_URL}/rol_empleado`, rolEmpleadoData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al crear al empleado:", error);
        throw error; 
    }
};
export const updateRolEmpleado = async (id, rolEmpleadoData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/rol_empleado/${id}`, rolEmpleadoData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el rol del empleado:", error);
        throw error; 
    }
};


// SERVICIO
export const getServicio = async () => {
    try {
        const response = await axios.get(`${API_URL}/servicio`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de servicios:", error);
        return []; 
    }
};
export const createServicio = async (servicioData) => {
    try {
        const response = await axios.post(`${API_URL}/servicio`, servicioData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar el servicio:", error);
        throw error; 
    }
};
export const updateServicio = async (id, servicioData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/servicio/${id}`, servicioData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el servicio:", error);
        throw error;
    }
};

// SERVICIO MEDICO
export const getServicioMedico = async () => {
    try {
        const response = await axios.get(`${API_URL}/servicio_medico`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de servicios medicos:", error);
        return []; 
    }
};
export const createServicioMedico = async (servicioMedicoData) => {
    try {
        const response = await axios.post(`${API_URL}/servicio_medico`, servicioMedicoData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar el servicio medico:", error);
        throw error; 
    }
};
export const updateServicioMedico = async (id, servicioMedicoData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/servicio_medico/${id}`, servicioMedicoData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el recibo:", error);
        throw error; 
    }
};

// SERVICIO TIENDA
export const createServicioTienda = async (servicioTiendaData) => {
    try {
        const response = await axios.post(`${API_URL}/servicio_tienda`, servicioTiendaData);
        // Retorna la respuesta del servidor (ej. el ID insertado o un mensaje de éxito)
        return response.data; 
    } catch (error) {
        // Lanza un error para que el componente de formulario pueda mostrar un mensaje al usuario
        console.error("Error al agregar el servicio de tienda:", error);
        throw error; 
    }
};
export const getServicioTienda = async () => {
    try {
        const response = await axios.get(`${API_URL}/servicio_tienda`); 
        return response.data; 
    } catch (error) {
        console.error("Error al obtener la lista de servicios de tienda:", error);
        return []; 
    }
};
export const updateServicioTienda = async (id, servicioTiendaData) => {
    try {
        // Envía el PUT al endpoint con el ID y los datos actualizados en el cuerpo (mascotaData)
        const response = await axios.put(`${API_URL}/servicio_tienda/${id}`, servicioTiendaData);
        return response.data; 
    } catch (error) {
        console.error("Error al actualizar el servicio de tienda:", error);
        throw error; 
    }
};