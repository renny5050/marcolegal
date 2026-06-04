const db = require('../config/db');

const Producto = {
    getAll: (callback) => {
        db.all("SELECT * FROM productos", [], (err, rows) => {
            callback(err, rows);
        });
    },
    getById: (id, callback) => {
        db.get("SELECT * FROM productos WHERE id = ?", [id], (err, row) => {
            callback(err, row);
        });
    },
    create: (producto, callback) => {
        const { nombre, descripcion, precio_base, imagen_url, stock } = producto;
        db.run(
            `INSERT INTO productos (nombre, descripcion, precio_base, imagen_url, stock) VALUES (?, ?, ?, ?, ?)`,
            [nombre, descripcion, precio_base, imagen_url, stock],
            function(err) {
                callback(err, this.lastID);
            }
        );
    },
    update: (id, producto, callback) => {
        const { nombre, descripcion, precio_base, stock } = producto;
        db.run(
            `UPDATE productos SET nombre = ?, descripcion = ?, precio_base = ?, stock = ? WHERE id = ?`,
            [nombre, descripcion, precio_base, stock, id],
            function(err) {
                callback(err, this.changes);
            }
        );
    },
    delete: (id, callback) => {
        db.run("DELETE FROM productos WHERE id = ?", [id], function(err) {
            callback(err, this.changes);
        });
    }
};

module.exports = Producto;
