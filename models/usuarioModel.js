const db = require('../config/db');

const Usuario = {
    findByEmail: (email, callback) => {
        db.get("SELECT * FROM usuarios WHERE email = ?", [email], (err, row) => {
            callback(err, row);
        });
    },
    create: (usuario, callback) => {
        const { nombre, email, password, rol } = usuario;
        db.run(
            `INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)`,
            [nombre, email, password, rol || 'comprador'],
            function(err) {
                callback(err, this.lastID);
            }
        );
    }
};

module.exports = Usuario;