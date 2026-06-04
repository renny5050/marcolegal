const Usuario = require('../models/usuarioModel');
const bcrypt = require('bcrypt');

const authController = {
    // --- Vistas ---
    mostrarLogin: (req, res) => res.render('login', { error: null }),
    mostrarRegistro: (req, res) => res.render('registro', { error: null }),
    mostrarLoginAdmin: (req, res) => res.render('admin/login-admin', { error: null }),

    // --- Procesos ---
    registrar: async (req, res) => {
        const { nombre, email, password } = req.body;
        try {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            Usuario.create({ nombre, email, password: hashedPassword, rol: 'comprador' }, (err) => {
                if (err) return res.render('registro', { error: 'El correo ya está registrado.' });
                res.redirect('/login');
            });
        } catch (error) {
            res.status(500).send("Error en el servidor");
        }
    },

    loginComprador: (req, res) => {
        const { email, password } = req.body;
        Usuario.findByEmail(email, async (err, user) => {
            if (err || !user) return res.render('login', { error: 'Credenciales inválidas.' });
            
            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) return res.render('login', { error: 'Credenciales inválidas.' });

            // Guardar sesión
            req.session.usuario = { id: user.id, nombre: user.nombre, rol: user.rol };
            res.redirect('/');
        });
    },

    loginAdmin: (req, res) => {
        const { email, password } = req.body;
        Usuario.findByEmail(email, async (err, user) => {
            if (err || !user || user.rol !== 'admin') {
                return res.render('admin/login-admin', { error: 'Acceso denegado o credenciales inválidas.' });
            }
            
            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) return res.render('admin/login-admin', { error: 'Credenciales inválidas.' });

            req.session.usuario = { id: user.id, nombre: user.nombre, rol: user.rol };
            res.redirect('/admin/productos/crear'); // Redirige al panel admin
        });
    },

    logout: (req, res) => {
        req.session.destroy();
        res.redirect('/');
    }
};

module.exports = authController;