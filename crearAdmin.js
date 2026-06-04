const db = require('./config/db');
const bcrypt = require('bcrypt');

async function crearAdministrador() {
    const nombre = "Administrador Ferremax";
    const email = "admin@ferremax.com";
    const password = "admin123"; // La contraseña que usarás para entrar
    const rol = "admin";

    try {
        // Encriptamos la contraseña tal como lo hace el controlador
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        db.run(
            `INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)`,
            [nombre, email, hashedPassword, rol],
            function(err) {
                if (err) {
                    console.error("Error al crear el administrador (¿Quizás ya existe el correo?):", err.message);
                } else {
                    console.log("✅ Administrador creado con éxito.");
                    console.log("👉 Correo: admin@ferremax.com");
                    console.log("👉 Contraseña: admin123");
                }
                // Cerramos la conexión a la base de datos para que el script termine
                db.close();
            }
        );
    } catch (error) {
        console.error("Error en la encriptación:", error);
    }
}

// Damos unos segundos para asegurar que la base de datos esté lista
setTimeout(crearAdministrador, 1000);