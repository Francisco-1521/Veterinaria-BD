const express = require('express');
const mysql = require('mysql2');
const cors = require('cors'); // Para permitir peticiones desde React

const app = express();
const port = 3001; // Puerto donde corre la API

app.use(cors());
app.use(express.json()); // Permite a Express leer cuerpos JSON

// Configuración de la Conexión a MySQL
// (Asegúrate de que estos datos coincidan con tu configuración de phpMyAdmin)
const db = mysql.createConnection({
    host: 'localhost',       // O la IP de tu servidor MySQL
    user: 'root',            // Tu usuario de MySQL
    // password: 'tu_password', // Tu contraseña de MySQL
    database: 'veterinaria_bd' // El nombre de la base de datos que quieres usar
});

// Prueba la conexión
db.connect(err => {
    if (err) {
        console.error('Error conectando a MySQL: ' + err.stack);
        return;
    }
    console.log('Conexión exitosa a MySQL ID: ' + db.threadId);
});

// ----------------------------------------------------------------------
// R U T A S   D E L   A P I   R E S T   ( C R U D )
// ----------------------------------------------------------------------

// MASCOTA
app.post('/mascota', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { nombre, sexo, edad, ruac, peso, cliente_id, especie_id } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO mascota (nombre, sexo, edad, ruac, peso, cliente_id, especie_id) VALUES (?, ?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [nombre, sexo, edad, ruac, peso, cliente_id, especie_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar a la mascota' });
        }
        return res.json({ message: 'Mascota agregada con éxito', id: result.insertId });
    });
});

app.get('/mascota', (req, res) => {
    const sql = `
        SELECT 
            m.*, 
            c.nombre AS nombre_cliente, 
            e.tipoEspecie AS tipoEspecie
        FROM 
            mascota m
        LEFT JOIN 
            cliente c ON m.cliente_id = c.id_cliente
        LEFT JOIN 
            especie e ON m.especie_id = e.id_especie;
    `;
    db.query(sql, (err, result) => {
        if (err){
            console.error('*** ERROR REAL DE MYSQL ***', err.message, err.sqlMessage);
            return res.status(500).json({ Error: 'Error al obtener datos' });
        }
        return res.json(result);
    });
});

app.put('/mascota/:id', (req, res) => {
    // El ID se obtiene del parámetro de la URL
    const idMascota = req.params.id;
    // Los nuevos datos se obtienen del cuerpo de la petición
    const { nombre, sexo, edad, ruac, peso, cliente_id, especie_id } = req.body; 
    
    const sql = `UPDATE mascota 
                 SET nombre = ?, sexo = ?, edad = ?, ruac = ?, peso = ?, cliente_id = ?, especie_id = ?
                 WHERE id_mascota = ?`;

    // Array de valores: deben coincidir con el orden de los '?' en el SET, 
    // y el último valor es el idMascota para la cláusula WHERE.
    const values = [nombre, sexo, edad, ruac, peso, cliente_id, especie_id, idMascota];
    
    db.query(sql, values, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al actualizar el cliente con su mascota' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Mascota no encontrado' });
        }
        return res.json({ message: 'Mascota actualizada con éxito' });
    });
});


// CITA
app.post('/cita', (req, res) => {
    const { mascota_id, servicio_medico_id, cliente_id, fecha_hora_completa } = req.body; 

    // --- Descomponer fecha y hora ---
    let fecha = null;
    let hora = null;

    if (fecha_hora_completa && typeof fecha_hora_completa === 'string' && fecha_hora_completa.includes('T')) {
        const [soloFecha, horaCompleta] = fecha_hora_completa.split('T');
        fecha = soloFecha; 
        hora = horaCompleta.slice(0, 8); // HH:MM:SS
    }
    // ---------------------------------

    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO cita (mascota_id, servicio_medico_id, cliente_id, fecha, hora) VALUES (?, ?, ?, ?, ?)';
    
    // Array de valores: ¡El orden es crucial!
    const values = [mascota_id, servicio_medico_id, cliente_id, fecha, hora];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al registrar la atención/cita', sqlMessage: err.sqlMessage });
        }
        return res.json({ message: 'Atención/Cita registrada con éxito', id: result.insertId });
    });
});

app.get('/cita', (req, res) => {
    // Consulta que une la tabla 'cita' con 'mascota', 'cliente' y 'servicio_medico'
    const sql = `
        SELECT 
            c.id_cita, 
            c.fecha, 
            c.hora,
            c.mascota_id,      
            c.cliente_id,        
            c.servicio_medico_id,
            m.nombre AS nombre_mascota,
            cl.nombre AS nombre_cliente,
            sm.tipo_servicio,
            sm.especificacion
        FROM cita c
        LEFT JOIN mascota m ON c.mascota_id = m.id_mascota
        LEFT JOIN cliente cl ON c.cliente_id = cl.id_cliente
        LEFT JOIN servicio_medico sm ON c.servicio_medico_id = sm.id_servicio_medico
        ORDER BY c.fecha DESC, c.hora DESC;
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener citas:', err.message);
            return res.status(500).json({ Error: 'Error al obtener citas' });
        }
        return res.json(result); 
    });
});

app.put('/cita/:id', (req, res) => {
    const id_cita = req.params.id;
    // Extraemos los IDs y los campos de fecha/hora para la actualización
    const { mascota_id, servicio_medico_id, cliente_id, fecha, hora } = req.body; 

    const sql = `
        UPDATE cita 
        SET 
            mascota_id = ?,
            servicio_medico_id = ?,
            cliente_id = ?,   
            fecha = ?, 
            hora = ?
        WHERE id_cita = ?
    `;

    const values = [mascota_id, servicio_medico_id, cliente_id, fecha, hora, id_cita ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar la cita:", err);
            return res.status(500).json({ Error: 'Error al actualizar la cita', sqlMessage: err.sqlMessage });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Cita no encontrada o sin cambios.' });
        }
        return res.json({ message: 'Cita actualizada con éxito' });
    });
});

// CLIENTE
app.post('/cliente', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { nombre, telefono, curp, correo, direccion, mascota_id } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO cliente (nombre, telefono, curp, correo, direccion, mascota_id) VALUES (?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [nombre, telefono, curp, correo, direccion, mascota_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar al cliente' });
        }
        return res.json({ message: 'Mascota agregada con éxito', id: result.insertId });
    });
});

app.get('/cliente', (req, res) => {
    // Solo necesitamos el ID y el nombre
    const sql = `
        SELECT 
            cl.id_cliente, 
            cl.nombre, 
            cl.telefono, 
            cl.curp, 
            cl.correo, 
            cl.direccion,
            cl.mascota_id,           
            m.nombre AS nombre_mascota
        FROM cliente cl
        LEFT JOIN mascota m ON cl.mascota_id = m.id_mascota 
        ORDER BY cl.id_cliente ASC; 
    `;
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener clientes:', err.message);
            return res.status(500).json({ Error: 'Error al obtener clientes' }); 
        }
        return res.json(result);
    });
});

app.put('/cliente/:id', (req, res) => {
    // 1. Obtener el ID del cliente desde los parámetros de la URL
    const id_cliente = req.params.id;
    
    // 2. Obtener los datos a actualizar desde el cuerpo de la petición (req.body)
    const { nombre, telefono, curp, correo, direccion } = req.body;

    // 3. Consulta SQL para actualizar los campos
    const sql = `
        UPDATE cliente 
        SET 
            nombre = ?, 
            telefono = ?, 
            curp = ?,
            correo = ?, 
            direccion = ?
        WHERE id_cliente = ?
    `;

    // 4. Array de valores: ¡El orden es CRUCIAL!
    const values = [nombre, telefono, curp,correo, direccion, id_cliente];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar el cliente:", err);
            return res.status(500).json({ Error: 'Error al actualizar el cliente', sqlMessage: err.sqlMessage });
        }
        
        // Verifica si se afectó alguna fila para confirmar la actualización
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado o sin cambios.' });
        }

        return res.json({ message: 'Cliente actualizado con éxito' });
    });
});

// ESPECIALIDAD VETERINARIO
app.post('/especialidad_veterinario', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { rol_empleado_id, especialidad, cedula_profesional } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO especialidad_veterinario (rol_empleado_id, especialidad, cedula_profesional) VALUES (?, ?, ?)';
    
    db.query(sql, [rol_empleado_id, especialidad, cedula_profesional], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar la nueva especialidad' });
        }
        return res.json({ message: 'Especidalidad del veterinario agregado con éxito', id: result.insertId });
    });
});

app.get('/especialidad_veterinario', (req, res) => {
    const sql = `
        SELECT 
            ev.id_especialidad,
            ev.rol_empleado_id,
            ev.especialidad,
            ev.cedula_profesional,
            re.nombre AS nombre_empleado 
        FROM especialidad_veterinario ev
        LEFT JOIN rol_empleado re ON ev.rol_empleado_id = re.id_rol_empleado 
        ORDER BY ev.id_especialidad ASC; 
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener especialidades de veterinarios:', err.message);
            return res.status(500).json({ Error: 'Error al obtener especialidades de veterinarios' }); 
        }
        return res.json(result);
    });
});

app.put('/especialidad_veterinario/:id', (req, res) => {
    const id_especialidad = req.params.id;
    const { rol_empleado_id, especialidad, cedula_profesional } = req.body;

    const sql = `
        UPDATE especialidad_veterinario 
        SET 
            rol_empleado_id = ?, 
            especialidad = ?, 
            cedula_profesional = ?
        WHERE id_especialidad = ?
    `;

    const values = [rol_empleado_id, especialidad, cedula_profesional, id_especialidad];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar la especialidad:", err);
            return res.status(500).json({ Error: 'Error al actualizar la especialidad', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Especialidad no encontrada o sin cambios.' });
        }

        return res.json({ message: 'Especialidad actualizada con éxito' });
    });
});

// ESPECIE
app.post('/especie', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { raza_id, tipoEspecie } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO especie (raza_id, tipoEspecie) VALUES (?, ?)';
    
    db.query(sql, [raza_id, tipoEspecie], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar la especie' });
        }
        return res.json({ message: 'Especie agregado con éxito', id: result.insertId });
    });
});

app.get('/especies', (req, res) => {
    const sql = `
        SELECT 
            e.id_especie, 
            e.raza_id, 
            e.tipoEspecie,
            r.tipoRaza AS nombre_raza
        FROM especie e
        LEFT JOIN raza r ON e.raza_id = r.id_raza 
        ORDER BY e.id_especie ASC; 
    `;
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener especies:', err.message);
            return res.status(500).json({ Error: 'Error al obtener especies' });
        }
        return res.json(result);
    });
});

app.put('/especie/:id', (req, res) => {
    const id_especie = req.params.id;
    // Los datos a actualizar: raza_id y tipoEspecie
    const { raza_id, tipoEspecie } = req.body; 

    const sql = `
        UPDATE especie 
        SET 
            raza_id = ?, 
            tipoEspecie = ?
        WHERE id_especie = ?
    `;

    // Array de valores: ¡El orden es CRUCIAL!
    const values = [
        raza_id, 
        tipoEspecie, 
        id_especie // El último valor es el ID usado en la cláusula WHERE
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar la especie:", err);
            return res.status(500).json({ Error: 'Error al actualizar la especie', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Especie no encontrada o sin cambios.' });
        }

        return res.json({ message: 'Especie actualizada con éxito' });
    });
});

// FACTURA
app.post('/factura', (req, res) => {
    // El frontend envía: { cliente_id, impuesto, total, fecha_hora_completa }
    const { cliente_id, impuesto, total, fecha_hora_completa } = req.body; 

    // --- Descomponer fecha y hora (Igual que en Pago) ---
    let fecha = null;
    let hora = null;

    if (fecha_hora_completa && typeof fecha_hora_completa === 'string' && fecha_hora_completa.includes('T')) {
        const [soloFecha, horaCompleta] = fecha_hora_completa.split('T');
        fecha = soloFecha; 
        hora = horaCompleta.slice(0, 8); // HH:MM:SS
    }
    // -----------------------------------------------------

    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO factura (cliente_id, impuesto, total, fecha, hora) VALUES (?, ?, ?, ?, ?)';
    
    // Array de valores: ¡El orden es crucial!
    db.query(sql, [cliente_id, impuesto, total, fecha, hora], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar la factura', sqlMessage: err.sqlMessage });
        }
        return res.json({ message: 'Factura agregada con éxito', id: result.insertId });
    });
});

app.get('/factura', (req, res) => {
    const sql = `
        SELECT 
            f.id_factura, 
            f.cliente_id, 
            f.impuesto, 
            f.total, 
            f.fecha, 
            f.hora,
            c.nombre AS nombre_cliente
        FROM factura f
        LEFT JOIN cliente c ON f.cliente_id = c.id_cliente
        ORDER BY f.id_factura DESC;
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener facturas:', err.message);
            return res.status(500).json({ Error: 'Error al obtener facturas' }); 
        }
        return res.json(result);
    });
});

app.put('/factura/:id', (req, res) => {
    const id_factura = req.params.id;
    // Los datos a actualizar
    const { cliente_id, impuesto, total, fecha_hora_completa } = req.body;

    // --- Descomponer fecha y hora (Igual que en POST) ---
    let fecha = null;
    let hora = null;

    if (fecha_hora_completa && typeof fecha_hora_completa === 'string' && fecha_hora_completa.includes('T')) {
        const [soloFecha, horaCompleta] = fecha_hora_completa.split('T');
        fecha = soloFecha; 
        hora = horaCompleta.slice(0, 8); // HH:MM:SS
    }
    // -----------------------------------------------------

    const sql = `
        UPDATE factura 
        SET 
            cliente_id = ?, 
            impuesto = ?, 
            total = ?, 
            fecha = ?, 
            hora = ?
        WHERE id_factura = ?
    `;

    const values = [cliente_id, impuesto, total, fecha, hora, id_factura];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar la factura:", err);
            return res.status(500).json({ Error: 'Error al actualizar la factura', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Factura no encontrada o sin cambios.' });
        }

        return res.json({ message: 'Factura actualizada con éxito' });
    });
});

// HISTORIA CLINICA
app.post('/historia_clinica', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { mascota_id, observaciones } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO historia_clinica (mascota_id, observaciones) VALUES (?, ?)';
    
    db.query(sql, [mascota_id, observaciones], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar la historia clinica' });
        }
        return res.json({ message: 'Historia clinica de la mascota agregado con éxito', id: result.insertId });
    });
});

app.get('/historia_clinica', (req, res) => {
    const sql = `
        SELECT 
            hc.id_historiaClinica, 
            hc.mascota_id, 
            hc.observaciones,
            m.nombre AS nombre_mascota 
        FROM historia_clinica hc
        LEFT JOIN mascota m ON hc.mascota_id = m.id_mascota
        ORDER BY hc.id_historiaClinica ASC;
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener historias clínicas:', err.message);
            return res.status(500).json({ Error: 'Error al obtener historias clínicas' }); 
        }
        return res.json(result);
    });
});

app.put('/historia_clinica/:id', (req, res) => {
    const id_historiaClinica = req.params.id;
    // Los datos a actualizar
    const { mascota_id, observaciones } = req.body;

    const sql = `
        UPDATE historia_clinica 
        SET 
            mascota_id = ?, 
            observaciones = ?
        WHERE id_historiaClinica = ?
    `;

    const values = [
        mascota_id, 
        observaciones, 
        id_historiaClinica
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar la historia clínica:", err);
            return res.status(500).json({ Error: 'Error al actualizar la historia clínica', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Historia clínica no encontrada o sin cambios.' });
        }

        return res.json({ message: 'Historia clínica actualizada con éxito' });
    });
});

// MEIDCAMENTO
app.post('/medicamento', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { nombre, presentacion, dosis } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO medicamento (nombre, presentacion, dosis) VALUES (?, ?, ?)';
    
    db.query(sql, [nombre, presentacion, dosis], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar el medicamento' });
        }
        return res.json({ message: 'Medicamento agregado con éxito', id: result.insertId });
    });
});

app.get('/medicamento', (req, res) => {
    const sql = 'SELECT * FROM medicamento ORDER BY nombre';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener medicamentos:', err.message);
            return res.status(500).json({ Error: 'Error al obtener medicamentos' });
        }
        return res.json(result);
    });
});

app.put('/medicamento/:id', (req, res) => {
    const id_medicamento = req.params.id;
    // Los datos a actualizar: nombre, presentacion y dosis
    const { nombre, presentacion, dosis } = req.body; 

    const sql = `
        UPDATE medicamento 
        SET 
            nombre = ?, 
            presentacion = ?, 
            dosis = ?
        WHERE id_medicamento = ?
    `;

    // Array de valores: ¡El orden es CRUCIAL!
    const values = [
        nombre, 
        presentacion, 
        dosis, 
        id_medicamento // El último valor es el ID usado en la cláusula WHERE
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar el medicamento:", err);
            return res.status(500).json({ Error: 'Error al actualizar el medicamento', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Medicamento no encontrado o sin cambios.' });
        }

        return res.json({ message: 'Medicamento actualizado con éxito' });
    });
});

// PAGO
app.post('/pago', (req, res) => {
    // El frontend envía: { monto, tipo_pago, fecha_pago: "YYYY-MM-DDTHH:MM:00" }
    const { monto, tipo_pago, fecha_pago } = req.body; 
    
    // --- Descomponer fecha_pago ---
    // Si fecha_pago existe, lo dividimos. Si no, o si está vacío, esto podría fallar
    // (pero el frontend ya lo hace obligatorio).
    let fecha = null;
    let hora = null;

    if (fecha_pago && typeof fecha_pago === 'string' && fecha_pago.includes('T')) {
        const [soloFecha, horaCompleta] = fecha_pago.split('T');
        fecha = soloFecha; // YYYY-MM-DD
        hora = horaCompleta.slice(0, 8); // HH:MM:SS
    }

    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO pago (monto, tipo_pago, fecha, hora) VALUES (?, ?, ?, ?)';
    
    // El orden es clave: [monto, tipo_pago, fecha, hora]
    db.query(sql, [monto, tipo_pago, fecha, hora], (err, result) => {
        if (err) {
            console.log(err);
            // Mostrar más información del error puede ser útil
            return res.status(500).json({ Error: 'Error al insertar el pago', sqlMessage: err.sqlMessage }); 
        }
        return res.json({ message: 'Pago agregado con éxito', id: result.insertId });
    });
});

app.get('/pago', (req, res) => {
    const sql = 'SELECT * FROM pago ORDER BY tipo_pago';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener los pagos:', err.message);
            return res.status(500).json({ Error: 'Error al obtener los pagos' });
        }
        // Es crucial que devuelvas un JSON con los datos (result)
        return res.json(result); 
    });

});

app.put('/pago/:id', (req, res) => {
    const id_pago = req.params.id;
    // Los datos a actualizar: monto, tipo_pago y fecha_pago (unificado)
    const { monto, tipo_pago, fecha_pago } = req.body; 

    // --- Descomponer fecha_pago ---
    let fecha = null;
    let hora = null;

    if (fecha_pago && typeof fecha_pago === 'string' && fecha_pago.includes('T')) {
        const [soloFecha, horaCompleta] = fecha_pago.split('T');
        fecha = soloFecha; // YYYY-MM-DD
        // Aseguramos formato HH:MM:SS para la base de datos
        hora = horaCompleta.length > 5 ? horaCompleta.slice(0, 8) : horaCompleta + ':00'; 
    }
    // NOTA: Si fecha_pago es NULL o no tiene formato 'T', 
    // fecha y hora serán NULL, lo cual podría ser un error si las columnas son NOT NULL.

    const sql = `
        UPDATE pago 
        SET 
            monto = ?, 
            tipo_pago = ?, 
            fecha = ?, 
            hora = ?
        WHERE id_pago = ?
    `;

    // Array de valores: ¡El orden es CRUCIAL!
    const values = [
        monto, 
        tipo_pago, 
        fecha, 
        hora, 
        id_pago // El último valor es el ID usado en la cláusula WHERE
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar el pago:", err);
            return res.status(500).json({ Error: 'Error al actualizar el pago', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pago no encontrado o sin cambios.' });
        }

        return res.json({ message: 'Pago actualizado con éxito' });
    });
});


// PRESCRIPCIÓN
app.post('/prescripcion', (req, res) => {
    const { indicaciones, rol_empleado_id, medicamento_id, mascota_id } = req.body;

    // Validación básica
    if (!indicaciones || !rol_empleado_id || !medicamento_id || !mascota_id) {
        return res.status(400).json({ 
            Error: 'Datos incompletos', 
            message: 'Todos los campos son obligatorios para la creación de una prescripción.' 
        });
    }

    const sql = `
        INSERT INTO prescripcion (indicaciones, rol_empleado_id, medicamento_id, mascota_id) 
        VALUES (?, ?, ?, ?)
    `;
    const values = [indicaciones, rol_empleado_id, medicamento_id, mascota_id];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al crear la prescripción:", err);
            if (err.errno === 1452) { // Código de error MySQL para clave foránea inexistente
                 return res.status(409).json({ Error: 'Error de integridad de datos', sqlMessage: 'El ID de empleado, medicamento o mascota no existe.' });
            }
            return res.status(500).json({ Error: 'Error al crear la prescripción', sqlMessage: err.sqlMessage });
        }
        return res.status(201).json({ message: 'Prescripción creada con éxito', id_prescripcion: result.insertId });
    });
});

app.get('/prescripcion', (req, res) => {

    const sql = `
        SELECT 
            p.id_prescripcion, 
            p.indicaciones, 
            p.rol_empleado_id,
            CONCAT(e.nombre, ' ', e.apellido) AS nombre_empleado, 
            p.medicamento_id, 
            m.nombre AS nombre_medicamento,      
            p.mascota_id,
            mas.nombre AS nombre_mascota         
        FROM prescripcion p
        LEFT JOIN rol_empleado e ON p.rol_empleado_id = e.id_rol_empleado 
        LEFT JOIN medicamento m ON p.medicamento_id = m.id_medicamento
        LEFT JOIN mascota mas ON p.mascota_id = mas.id_mascota
        ORDER BY p.id_prescripcion DESC; 
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener prescripciones:', err.message);
            // Mostrar un error genérico para el cliente, el error específico está en la consola.
            return res.status(500).json({ Error: 'Error al obtener prescripciones' }); 
        }
        return res.json(result);
    });
});

app.put('/prescripcion/:id', (req, res) => {
    const id_prescripcion = req.params.id;
    // Los datos a actualizar
    const { indicaciones, rol_empleado_id, medicamento_id, mascota_id } = req.body;

    console.log(`[DEBUG PUT ${id_prescripcion}] Body recibido:`, req.body); 

    // Nos aseguramos que los IDs sean números y existan, evitando mandar NULL.
    if (!indicaciones || !rol_empleado_id || !medicamento_id || !mascota_id) {
        return res.status(400).json({ 
            Error: 'Datos incompletos', 
            message: 'Todos los campos (indicaciones, rol_empleado_id, medicamento_id, mascota_id) son obligatorios para la actualización.' 
        });
    }
    
    // Convertir a enteros para asegurar el tipo de dato si el frontend los envía como cadena
    const empId = parseInt(rol_empleado_id, 10);
    const medId = parseInt(medicamento_id, 10);
    const masId = parseInt(mascota_id, 10);

    if (isNaN(empId) || isNaN(medId) || isNaN(masId)) {
        return res.status(400).json({ 
            Error: 'IDs inválidos', 
            message: 'Los IDs de empleado, medicamento y mascota deben ser números enteros.' 
        });
    }

    const sql = `
        UPDATE prescripcion 
        SET 
            indicaciones = ?, 
            rol_empleado_id = ?, 
            medicamento_id = ?, 
            mascota_id = ?
        WHERE id_prescripcion = ?
    `;

    const values = [
        indicaciones, 
        empId, // Usamos los IDs validados
        medId, 
        masId, 
        id_prescripcion
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Error al actualizar la prescripción:", err);
            // Si hay un error de clave foránea, lo reportamos mejor
            if (err.errno === 1452) {
                 return res.status(409).json({ Error: 'Error de integridad de datos', sqlMessage: 'El ID de empleado, medicamento o mascota no existe.' });
            }
            return res.status(500).json({ Error: 'Error al actualizar la prescripción', sqlMessage: err.sqlMessage });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Prescripción no encontrada o sin cambios.' });
        }

        return res.json({ message: 'Prescripción actualizada con éxito' });
    });
});

// RAZA
app.post('/raza', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { tipoRaza } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO raza (tipoRaza) VALUES (?)';
    
    db.query(sql, [tipoRaza], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar la raza' });
        }
        return res.json({ message: 'Raza agregada con éxito', id: result.insertId });
    });
});
app.get('/raza', (req, res) => {
    const sql = 'SELECT * FROM raza ORDER BY tipoRaza';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener razas:', err.message);
            return res.status(500).json({ Error: 'Error al obtener razas' });
        }
        return res.json(result);
    });
});
app.put('/raza/:id', (req, res) => {
    const id = req.params.id;
    const { tipoRaza } = req.body;

    // Consulta SQL para actualizar los datos
    const sql = 'UPDATE raza SET tipoRaza = ? WHERE id_raza = ?';

    db.query(sql, [tipoRaza, id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al actualizar la raza' });
        }
        // Verifica si se afectó alguna fila (si el ID existía)
        if (result.affectedRows === 0) {
            return res.status(404).json({ Error: 'Raza no encontrada' });
        }
        return res.json({ message: 'Raza actualizada con éxito' });
    });
});

// RECIBO
app.post('/recibo', (req, res) => {
    // El frontend envía: { pago_id, servicio_id, rol_empleado_id }
    const { pago_id, servicio_id, rol_empleado_id } = req.body; 

    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO recibo (pago_id, servicio_id, rol_empleado_id) VALUES (?, ?, ?)';
    
    // Array de valores: ¡El orden es crucial!
    const values = [pago_id, servicio_id, rol_empleado_id];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.log(err);
            // Verifica las restricciones de clave foránea si da error 500
            return res.status(500).json({ Error: 'Error al registrar el recibo', sqlMessage: err.sqlMessage });
        }
        return res.json({ message: 'Recibo registrado con éxito', id: result.insertId });
    });
});

app.get('/recibo', (req, res) => {
    // Definición de la consulta SQL con múltiples JOINs
    const sql = `
        SELECT 
            r.id_recibo,
            r.pago_id,
            r.servicio_id,
            r.rol_empleado_id,
            p.tipo_pago,                
            s.tipo AS tipo_servicio,     
            s.nombre AS nombre_servicio, 
            re.nombre AS nombre_empleado, 
            re.apellido AS apellido_empleado 
        FROM 
            recibo r
        JOIN 
            pago p ON r.pago_id = p.id_pago
        JOIN 
            servicio s ON r.servicio_id = s.id_servicio
        JOIN 
            rol_empleado re ON r.rol_empleado_id = re.id_rol_empleado
        ORDER BY 
            r.id_recibo DESC
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener recibos:', err.message);
            return res.status(500).json({ Error: 'Error al obtener recibos' });
        }
        return res.json(result);
    });
});

app.put('/recibo/:id', (req, res) => {
    const id = req.params.id; // id_recibo
    const { pago_id, servicio_id, rol_empleado_id } = req.body; 

    // Consulta SQL para actualizar los IDs de referencia
    const sql = 'UPDATE recibo SET pago_id = ?, servicio_id = ?, rol_empleado_id = ? WHERE id_recibo = ?';

    db.query(sql, [pago_id, servicio_id, rol_empleado_id, id], (err, result) => {
        if (err) {
            console.error('Error en el UPDATE:', err);
            return res.status(500).json({ Error: 'Error al actualizar el recibo' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ Error: 'Recibo no encontrado o sin cambios' });
        }
        return res.json({ message: 'Recibo actualizado con éxito' });
    });
});

// ROL EMPLEADO
app.post('/rol_empleado', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { telefono, nombre, apellido, puesto, correo } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO rol_empleado (telefono, nombre, apellido, puesto, correo) VALUES (?, ?, ?, ?, ?)';
    
    db.query(sql, [telefono, nombre, apellido, puesto, correo], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar al nuevo empleado' });
        }
        return res.json({ message: 'Empleado agregado con éxito', id: result.insertId });
    });
});

app.get('/rol_empleado', (req, res) => {
    const sql = 'SELECT * FROM rol_empleado ORDER BY nombre';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener empleados:', err.message);
            return res.status(500).json({ Error: 'Error al obtener empleados' });
        }
        return res.json(result);
    });
});

app.put('/rol_empleado/:id', (req, res) => {
    // El ID del empleado a actualizar viene de los parámetros de la URL
    const id = req.params.id;
    // Los datos a actualizar vienen del cuerpo de la petición
    const { telefono, nombre, apellido, puesto, correo } = req.body;

    // Consulta SQL para actualizar los datos
    const sql = 'UPDATE rol_empleado SET telefono = ?, nombre = ?, apellido = ?, puesto = ?, correo = ? WHERE id_rol_empleado = ?';

    db.query(sql, [telefono, nombre, apellido, puesto, correo, id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al actualizar el empleado' });
        }
        // Verifica si se afectó alguna fila (si el ID existía)
        if (result.affectedRows === 0) {
            return res.status(404).json({ Error: 'Empleado no encontrado' });
        }
        return res.json({ message: 'Empleado actualizado con éxito' });
    });
});

// SERVICIO
app.post('/servicio', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { rolEmpleado_id, tipo, nombre, precio } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO servicio (rolEmpleado_id, tipo, nombre, precio) VALUES (?, ?, ?, ?)';
    
    db.query(sql, [rolEmpleado_id, tipo, nombre, precio], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar el servicio' });
        }
        return res.json({ message: 'Servicio agregado con éxito', id: result.insertId });
    });
});
app.get('/servicio', (req, res) => {
    // La consulta usa JOIN para combinar las tablas servicio y rol_empleado.
    // Seleccionamos todos los campos del servicio (s.*)
    // y renombramos los campos de empleado (e.nombre, e.apellido) para evitar conflictos.
    const sql = `
        SELECT 
            s.*,
            e.nombre AS nombre_empleado,
            e.apellido AS apellido_empleado
        FROM 
            servicio s
        JOIN 
            rol_empleado e ON s.rolEmpleado_id = e.id_rol_empleado
        ORDER BY 
            s.nombre
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener servicios:', err.message);
            return res.status(500).json({ Error: 'Error al obtener servicios' });
        }
        // El resultado ahora incluirá id_servicio, rolEmpleado_id, tipo, nombre, precio,
        // y los nuevos campos: nombre_empleado y apellido_empleado.
        return res.json(result);
    });
});

app.put('/servicio/:id', (req, res) => {
    // El ID del servicio a actualizar viene de los parámetros de la URL
    const id = req.params.id;
    // Los datos a actualizar vienen del cuerpo de la petición
    const { rolEmpleado_id, tipo, nombre, precio } = req.body;

    // Consulta SQL para actualizar los datos
    const sql = 'UPDATE servicio SET rolEmpleado_id = ?, tipo = ?, nombre = ?, precio = ? WHERE id_servicio = ?';

    db.query(sql, [rolEmpleado_id, tipo, nombre, precio, id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al actualizar el servicio' });
        }
        // Verifica si se afectó alguna fila (si el ID existía)
        if (result.affectedRows === 0) {
            return res.status(404).json({ Error: 'Servicio no encontrado' });
        }
        return res.json({ message: 'Servicio actualizado con éxito' });
    });
});

// SERVICIO MEDICO
app.post('/servicio_medico', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { tipo_servicio, especificacion, servicio_id } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO servicio_medico (tipo_servicio, especificacion, servicio_id) VALUES (?, ?, ?)';
    
    db.query(sql, [tipo_servicio, especificacion, servicio_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar el servicio medico' });
        }
        return res.json({ message: 'Servicio médico agregado con éxito', id: result.insertId });
    });
});

app.get('/servicio-medico', (req, res) => {
    // JOIN para obtener el nombre del servicio (s.nombre) en lugar solo del ID (sm.servicio_id)
    const sql = `
        SELECT 
            sm.id_servicio_medico,
            sm.tipo_servicio,
            sm.especificacion,
            sm.servicio_id,
            s.nombre AS nombre_servicio
        FROM 
            servicio_medico sm
        JOIN 
            servicio s ON sm.servicio_id = s.id_servicio
        ORDER BY 
            sm.tipo_servicio, s.nombre
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener servicios médicos:', err.message);
            return res.status(500).json({ Error: 'Error al obtener servicios médicos' });
        }
        return res.json(result);
    });
});

app.put('/servicio_medico/:id', (req, res) => {
    const id = req.params.id; // Esto es id_servicio_medico (e.g., 9)
    // El frontend (ServicioMedicoList.js) SÓLO envía estos dos campos:
    const { tipo_servicio, especificacion } = req.body; 

    // Consulta SQL ajustada para actualizar solo tipo_servicio y especificacion
    const sql = 'UPDATE servicio_medico SET tipo_servicio = ?, especificacion = ? WHERE id_servicio_medico = ?';

    db.query(sql, [tipo_servicio, especificacion, id], (err, result) => {
        if (err) {
            console.error('Error en el UPDATE:', err);
            return res.status(500).json({ Error: 'Error al actualizar el servicio médico en la DB' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ Error: 'Servicio médico no encontrado o sin cambios' });
        }
        return res.json({ message: 'Servicio médico actualizado con éxito' });
    });
});

app.get('/servicio_medico', (req, res) => {
    const sql = 'SELECT * FROM servicio_medico ORDER BY id_servicio_medico';
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener servicios médicos:', err.message);
            return res.status(500).json({ Error: 'Error al obtener servicios médicos' });
        }
        // Es crucial que devuelvas un JSON con los datos (result)
        return res.json(result); 
    });
});

// SERVICIO TIENDA
app.post('/servicio_tienda', (req, res) => {
    // Los datos (nombre y precio) vienen del cuerpo de la petición de React
    const { servicio_id, nombre_producto, cantidad } = req.body; 
    
    // Consulta SQL para insertar datos
    const sql = 'INSERT INTO servicio_tienda (servicio_id, nombre_producto, cantidad) VALUES (?, ?, ?)';
    
    db.query(sql, [servicio_id, nombre_producto, cantidad], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ Error: 'Error al insertar el servicio de tienda' });
        }
        return res.json({ message: 'Servicio de tienda agregado con éxito', id: result.insertId });
    });
});

app.get('/servicio_tienda', (req, res) => {
    // JOIN para obtener el nombre del servicio (s.nombre) asociado al producto
    const sql = `
        SELECT 
            st.id_servicio_tienda,
            st.servicio_id,
            st.nombre_producto,
            st.cantidad,
            s.nombre AS nombre_servicio
        FROM 
            servicio_tienda st
        JOIN 
            servicio s ON st.servicio_id = s.id_servicio
        ORDER BY 
            st.id_servicio_tienda
    `;
    
    db.query(sql, (err, result) => {
        if (err){
            console.error('Error al obtener servicios de tienda:', err.message);
            return res.status(500).json({ Error: 'Error al obtener servicios de tienda' });
        }
        return res.json(result);
    });
});

app.put('/servicio_tienda/:id', (req, res) => {
    const id = req.params.id; // id_servicio_tienda
    // El frontend ahora sólo enviará los campos de la tabla tienda, excluyendo servicio_id
    const { nombre_producto, cantidad } = req.body; 

    // Consulta SQL para actualizar los datos
    const sql = 'UPDATE servicio_tienda SET nombre_producto = ?, cantidad = ? WHERE id_servicio_tienda = ?';

    db.query(sql, [nombre_producto, cantidad, id], (err, result) => {
        if (err) {
            console.error('Error en el UPDATE:', err);
            return res.status(500).json({ Error: 'Error al actualizar el producto de tienda' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ Error: 'Producto de tienda no encontrado' });
        }
        return res.json({ message: 'Producto de tienda actualizado con éxito' });
    });
});

// Inicia el servidor
app.listen(port, () => {
    console.log(`Servidor API corriendo en http://localhost:${port}`);
});