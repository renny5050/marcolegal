const express = require('express');
const path = require('path');
const session = require('express-session');
const db = require('./config/db'); // Importar para asegurar la inicialización de SQLite
const productoController = require('./controllers/productoController');
const authController = require('./controllers/authController');
const carritoController = require('./controllers/carritoController');

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 1. CONFIGURACIÓN DEL MOTOR DE VISTAS (EJS)
// ==========================================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


const multer = require('multer');

// Configuración de Multer para guardar las imágenes de los productos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'public/img/productos')); // Carpeta destino
    },
    filename: (req, file, cb) => {
        // Generamos un nombre único: Fecha_actual + extensión original (.jpg, .png)
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ==========================================
// 2. MIDDLEWARES PRINCIPALES
// ==========================================
// Procesar datos enviados desde formularios (URL Encoded) y JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Servir archivos estáticos (CSS, imágenes, JS del cliente) desde la carpeta 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de Sesiones (Esencial para el control de roles: Admin / Comprador)
app.use(session({
    secret: 'ferremax_secret_key_12345', // Cambia esto por una clave segura en producción
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 día de duración
}));

// Middleware global para pasar variables de sesión a todas las vistas EJS
app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null; // Si no hay sesión, será null
    next();
});

// Middleware de simulación de Autenticación (Temporal para desarrollo)
// Descomenta las líneas de adentro si quieres probar la vista como Administrador de inmediato
app.use((req, res, next) => {
    // req.session.usuario = { id: 1, nombre: 'Admin Ferremax', rol: 'admin' };
    next();
});

// ==========================================
// 3. ENRUTAMIENTO (ROUTES)
// ==========================================

// --- RUTAS DE PRODUCTOS (TIENDA Y CRUD) ---
// Catálogo principal (Página de inicio)
app.get('/', productoController.listarProductos);

// Vista para el Administrador: Formulario de creación
app.get('/admin/productos/crear', productoController.mostrarCrear);

// Procesar la creación del nuevo producto
// Procesar la creación del nuevo producto (Aceptando UNA imagen llamada 'imagen')
app.post('/admin/productos', upload.single('imagen'), productoController.crearProducto);
app.post('/admin/productos/eliminar/:id', productoController.eliminarProducto);

// --- RUTAS INFORMATIVAS Y ADICIONALES ---

// Sección Quiénes Somos (Muestra el Acta Constitutiva de la empresa)
app.get('/quienes-somos', (req, res) => {
    res.render('quienes-somos', {
        titulo: "Quiénes Somos - Acta Constitutiva",
        empresa: "Ferremax C.A.",
        rif: "J-12345678-9",
        // Datos simulados del acta para renderizar en la vista
        actaConstitutiva: {
            fechaInscripcion: "15 de Octubre de 2018",
            registroMercantil: "Primero del Estado Táchira",
            capitalSocial: "100.000,00 USD",
            objetoPrincipal: "Compra, venta, distribución, importación y exportación de materiales de ferretería, herramientas manuales, eléctricas, materiales de construcción y afines."
        }
    });
});

// --- RUTAS DEL CARRITO DE COMPRAS ---
app.get('/carrito', carritoController.verCarrito);
app.post('/carrito/agregar', carritoController.agregarProducto);
app.post('/carrito/checkout', carritoController.generarRecibo);

// Sección de Login / Registro (Simulado)
// --- RUTAS DE AUTENTICACIÓN ---
app.get('/login', authController.mostrarLogin);
app.post('/login', authController.loginComprador);

app.get('/registro', authController.mostrarRegistro);
app.post('/registro', authController.registrar);

app.get('/admin/login', authController.mostrarLoginAdmin);
app.post('/admin/login', authController.loginAdmin);

app.get('/logout', authController.logout);


// ==========================================
// 4. MANEJO DE ERRORES (404 Not Found)
// ==========================================
app.use((req, res) => {
    res.status(404).send('<h1>Error 404: Página no encontrada en Ferremax C.A.</h1><a href="/">Volver al inicio</a>');
});

// ==========================================
// 5. INICIALIZACIÓN DEL SERVIDOR
// ==========================================
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(` Servidor de Ferremax C.A. corriendo con éxito`);
    console.log(` URL local: http://localhost:${PORT}`);
    console.log(`==================================================`);
});