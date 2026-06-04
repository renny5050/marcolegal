const db = require('../config/db');
const Producto = require('../models/productoModel'); // IMPORTANTE: Importamos el modelo para leer el stock

const carritoController = {
    // 1. Mostrar la vista del carrito
    verCarrito: (req, res) => {
        const carrito = req.session.carrito || [];
        let total = 0;
        carrito.forEach(item => total += parseFloat(item.precio_total));

        res.render('carrito', { carritoItems: carrito, total: total.toFixed(2) });
    },

    // 2. Agregar un producto al carrito con Validación de Stock
    agregarProducto: (req, res) => {
        const { producto_id, nombre, precio, cantidad } = req.body;
        const cantidadAComprar = parseInt(cantidad) || 1;
        const idProd = parseInt(producto_id);

        // A. Buscamos el producto en la base de datos para ver el stock REAL
        Producto.getById(idProd, (err, productoDb) => {
            if (err || !productoDb) {
                return res.status(404).send("Producto no encontrado");
            }

            const stockDisponible = productoDb.stock;
            
            if (!req.session.carrito) req.session.carrito = [];
            const carrito = req.session.carrito;
            
            const index = carrito.findIndex(item => item.producto_id == idProd);
            let cantidadActualEnCarrito = index > -1 ? carrito[index].cantidad : 0;

            // B. VALIDACIÓN DE SEGURIDAD BACKEND
            if (cantidadActualEnCarrito + cantidadAComprar > stockDisponible) {
                // Si intenta meter más de lo que hay, mostramos una alerta y lo devolvemos
                return res.send(`
                    <script>
                        alert("¡Stock insuficiente! Solo quedan ${stockDisponible} unidades disponibles y tienes ${cantidadActualEnCarrito} en tu carrito.");
                        window.location.href = "/";
                    </script>
                `);
            }

            // C. Si pasa la prueba de seguridad, lo agregamos
            if (index > -1) {
                carrito[index].cantidad += cantidadAComprar;
                carrito[index].precio_total = (carrito[index].cantidad * parseFloat(precio)).toFixed(2);
            } else {
                carrito.push({
                    producto_id: idProd,
                    nombre: nombre,
                    cantidad: cantidadAComprar,
                    precio_unitario: parseFloat(precio).toFixed(2),
                    precio_total: (cantidadAComprar * parseFloat(precio)).toFixed(2)
                });
            }
            
            res.redirect('/');
        });
    },

    // 3. Generar Recibo y Restar Inventario
    generarRecibo: (req, res) => {
        if (!req.session.usuario) return res.redirect('/login');
        
        const carrito = req.session.carrito || [];
        if (carrito.length === 0) return res.redirect('/carrito');

        let total = 0;
        carrito.forEach(item => total += parseFloat(item.precio_total));

        // Creamos la orden general
        db.run(`INSERT INTO ordenes (usuario_id, total) VALUES (?, ?)`, 
            [req.session.usuario.id, total], function(err) {
            if (err) return res.status(500).send("Error al crear la orden.");
            
            const orden_id = this.lastID;
            
            // Preparamos las consultas para detalle y para actualizar el stock
            const stmtDetalle = db.prepare(`INSERT INTO detalle_ordenes (orden_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)`);
            const stmtStock = db.prepare(`UPDATE productos SET stock = stock - ? WHERE id = ?`); // ¡NUEVO: Lógica de inventario!

            carrito.forEach(item => {
                // Insertamos el detalle de la compra
                stmtDetalle.run(orden_id, item.producto_id, item.cantidad, item.precio_unitario);
                // Le restamos los productos comprados a nuestro inventario
                stmtStock.run(item.cantidad, item.producto_id);
            });
            
            stmtDetalle.finalize();
            stmtStock.finalize();

            // Vaciamos el carrito
            req.session.carrito = [];
            
            res.send(`
                <div style="text-align:center; padding: 50px; font-family: sans-serif;">
                    <h1 style="color: #14253e;">¡Compra Exitosa!</h1>
                    <p style="color: #808285;">Tu número de recibo es: <strong>#000${orden_id}</strong></p>
                    <br><a href="/" style="padding: 10px 25px; background: #f36c21; color: white; text-decoration: none; border-radius: 50px;">Volver a la tienda</a>
                </div>
            `);
        });
    }
};

module.exports = carritoController;