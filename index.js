const express = require('express');
const mysql = require('mysql');
const app = express();

// Archivos estáticos de tu proyecto
app.use('/CSS', express.static(__dirname + '/CSS'));
app.use('/galeria', express.static(__dirname + '/galeria'));
app.use('/img', express.static(__dirname + '/img'));
app.use(express.static(__dirname));

// Conexión a MySQL en XAMPP
let conexion = mysql.createConnection({
    host: 'localhost',
    database: 'academia',
    user: 'root',
    password: ''
});

conexion.connect((err) => {
    if (err) throw err;
    console.log('Conectado a la base de datos academia en XAMPP');
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 1. Ruta principal
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// 2. Guardar datos del formulario de contactos (reemplaza a envio.php)
app.post('/validar', (req, res) => {
    const datos = req.body;
    let nombres = datos.nombres;
    let direction = datos.direction;
    let correo = datos.correo;
    let comentarios = datos.comentarios;

    let registrar = "INSERT INTO datos (nombres, direction, correo, comentarios) VALUES (?, ?, ?, ?)";

    conexion.query(registrar, [nombres, direction, correo, comentarios], (error) => {
        if (error) {
            throw error;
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

// 3. Validar inicio de sesión (reemplaza a login.php)
app.post('/login', (req, res) => {
    const { usuario, password } = req.body;

    let consulta = "SELECT * FROM academia WHERE usuario = ? AND password = ?";

    conexion.query(consulta, [usuario, password], (error, resultados) => {
        if (error) throw error;

        if (resultados.length > 0) {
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
        if (error) throw error;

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

app.listen(3000, () => {
    console.log('Servidor creado en http://localhost:3000');
});