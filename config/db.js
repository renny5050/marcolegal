const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../ferremax.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error al conectar con la base de datos:', err.message);
    } else {
        console.log('Conexión exitosa a la base de datos SQLite.');
        db.serialize(() => {
            // Tabla Usuarios
            db.run(`CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                rol TEXT CHECK(rol IN ('admin', 'comprador')) NOT NULL DEFAULT 'comprador'
            )`);

            // Tabla Productos
            db.run(`CREATE TABLE IF NOT EXISTS productos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                descripcion TEXT,
                precio_base REAL NOT NULL,
                imagen_url TEXT,
                stock INTEGER DEFAULT 0
            )`);

            // Tabla Órdenes (Recibos de venta)
            db.run(`CREATE TABLE IF NOT EXISTS ordenes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER,
                total REAL NOT NULL,
                fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
            )`);

            // Tabla Detalle de Órdenes (Carrito consolidado)
            db.run(`CREATE TABLE IF NOT EXISTS detalle_ordenes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                orden_id INTEGER,
                producto_id INTEGER,
                cantidad INTEGER NOT NULL,
                precio_unitario REAL NOT NULL,
                FOREIGN KEY (orden_id) REFERENCES ordenes(id),
                FOREIGN KEY (producto_id) REFERENCES productos(id)
            )`);
        });
    }
});

module.exports = db;
