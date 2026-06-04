const Producto = require('../models/productoModel');
const IVA_RATE = 0.16; // 16% IVA

const productoController = {
    // Leer todos (Para la tienda)
    listarProductos: (req, res) => {
        Producto.getAll((err, productos) => {
            if (err) return res.status(500).send("Error interno del servidor");
            
            // Calculamos el IVA dinámicamente antes de enviar a la vista
            const productosConIva = productos.map(p => {
                const iva = p.precio_base * IVA_RATE;
                return {
                    ...p,
                    iva: iva.toFixed(2),
                    precio_final: (p.precio_base + iva).toFixed(2)
                };
            });
            
            res.render('index', { productos: productosConIva });
        });
    },

    // Mostrar formulario de creación (Solo Admin)
    mostrarCrear: (req, res) => {
        res.render('admin/crearProducto');
    },

    // Guardar nuevo producto (Create)
    crearProducto: (req, res) => {
    // Si multer subió un archivo, construimos la ruta. Si no, usamos la de por defecto.
    const rutaImagen = req.file ? `/img/productos/${req.file.filename}` : '/img/default-tool.png';

    const nuevoProducto = {
        nombre: req.body.nombre,
        descripcion: req.body.descripcion,
        precio_base: parseFloat(req.body.precio_base),
        stock: parseInt(req.body.stock),
        imagen_url: rutaImagen // Aquí guardamos la ruta real
    };
    
    Producto.create(nuevoProducto, (err, id) => {
        if (err) return res.status(500).send("Error al crear el producto");
        res.redirect('/'); // Volver a la tienda tras crear el ítem
    });
},
    eliminarProducto: (req, res) => {
        // Por seguridad, verificamos nuevamente que quien intenta borrar sea admin
        if (!req.session.usuario || req.session.usuario.rol !== 'admin') {
            return res.status(403).send("Acceso denegado: Solo los administradores pueden eliminar productos.");
        }

        const idProducto = req.params.id;
        
        Producto.delete(idProducto, (err, changes) => {
            if (err) return res.status(500).send("Error interno al intentar eliminar el producto");
            
            // Si todo sale bien, recargamos la tienda
            res.redirect('/');
        });
    }
    
    // Aquí agregarías modificar y eliminar usando lógica similar...
};

module.exports = productoController;