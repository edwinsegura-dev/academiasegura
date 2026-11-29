const express = require('express');
const mysql = require('mysql2');
const app = express();

// Archivos estáticos de tu proyecto
app.use('/CSS', express.static(__dirname + '/CSS'));
app.use('/galeria', express.static(__dirname + '/galeria'));
app.use('/img', express.static(__dirname + '/img'));
app.use(express.static(__dirname));

// Conexión a MySQL (funciona en Railway y en XAMPP local)
const conexion = mysql.createPool(
    process.env.MYSQL_URL || {
        host: process.env.MYSQLHOST || 'localhost',
        port: process.env.MYSQLPORT || 3306,
        database: process.env.MYSQLDATABASE || 'academia',
        user: process.env.MYSQLUSER || 'root',
        password: process.env.MYSQLPASSWORD || ''
    }
);

// Crear tablas automáticamente en Railway si no existen
conexion.query(`
    CREATE TABLE IF NOT EXISTS academia (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario VARCHAR(100) NOT NULL,
        password VARCHAR(100) NOT NULL
    )
`, (err) => {
    if (err) {
        console.error("Error creando tabla academia:", err);
    } else {
        conexion.query("SELECT COUNT(*) AS total FROM academia", (err, res) => {
            if (!err && res[0].total === 0) {
                conexion.query(
                    "INSERT INTO academia (usuario, password) VALUES ('admin', '123456'), ('usuarioxy', '123456')"
                );
            }
        });
    }
});

conexion.query(`
    CREATE TABLE IF NOT EXISTS datos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombres VARCHAR(100) NOT NULL,
        direction VARCHAR(150) NOT NULL,
        correo VARCHAR(100) NOT NULL,
        comentarios TEXT NOT NULL
    )
`, (err) => {
    if (err) {
        console.error("Error creando tabla datos:", err);
    }
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 1. Ruta principal
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// 2. Guardar datos del formulario de contactos
app.post('/validar', (req, res) => {
    const { nombres, direction, correo, comentarios } = req.body;
    const registrar = "INSERT INTO datos (nombres, direction, correo, comentarios) VALUES (?, ?, ?, ?)";

    conexion.query(registrar, [nombres, direction, correo, comentarios], (error) => {
        if (error) {
            console.error(error);
            res.status(500).send("Error al guardar los datos: " + (error.sqlMessage || error.message));
        } else {
            res.send(`
                <script>
                    alert("Datos enviados correctamente");
                    window.location.href = "/contactos.html";
                </script>
            `);
        }
    });
});

// 3. Validar inicio de sesión
app.post('/login', (req, res) => {
    const { usuario, password } = req.body;
    const consulta = "SELECT * FROM academia WHERE usuario = ? AND password = ?";

    conexion.query(consulta, [usuario, password], (error, resultados) => {
        if (error) {
            console.error(error);
            res.status(500).send("Error en el servidor: " + (error.sqlMessage || error.message));
        } else if (resultados.length > 0) {
            res.send(`
                <script>
                    alert("Bienvenido ${usuario}");
                    window.location.href = "/reporte";
                </script>
            `);
        } else {
            res.send(`
                <script>
                    alert("Usuario o contraseña incorrectos");
                    window.location.href = "/login.html";
                </script>
            `);
        }
    });
});

// 4. Reporte de recopilación de datos
app.get('/reporte', (req, res) => {
    conexion.query("SELECT * FROM datos", (error, resultados) => {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al cargar el reporte: " + (error.sqlMessage || error.message));
        }

        let filas = resultados.map((fila, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${fila.nombres}</td>
                <td>${fila.direction}</td>
                <td>${fila.correo}</td>
                <td>${fila.comentarios}</td>
            </tr>
        `).join('');

        res.send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Reporte de Datos - La Academia</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 30px; background: #f4f6f8; }
                    .contenedor { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
                    h1 { color: #2c3e50; margin-bottom: 5px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                    th { background-color: #2c3e50; color: white; }
                    tr:nth-child(even) { background-color: #f9f9f9; }
                    .acciones { margin-top: 15px; display: flex; gap: 10px; }
                    .btn { padding: 10px 16px; color: white; border: none; border-radius: 5px; cursor: pointer; text-decoration: none; font-size: 14px; }
                    .btn-pdf { background: #27ae60; }
                    .btn-volver { background: #34495e; }
                    @media print { .acciones { display: none; } }
                </style>
            </head>
            <body>
                <div class="contenedor">
                    <h1>Reporte de Recopilación de Datos - La Academia</h1>
                    <p>Total de registros almacenados: <strong>${resultados.length}</strong></p>
                    <div class="acciones">
                        <button class="btn btn-pdf" onclick="window.print()">Imprimir / Guardar PDF</button>
                        <a class="btn btn-volver" href="/index.html">Volver al inicio</a>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Nombres</th>
                                <th>Dirección</th>
                                <th>Correo</th>
                                <th>Comentarios</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filas}
                        </tbody>
                    </table>
                </div>
            </body>
            </html>
        `);
    });
});

// Puerto dinámico para Railway (y 3000 en local)
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
