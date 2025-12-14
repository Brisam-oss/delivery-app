import Pedido from "../models/pedido.js";
import Repartidor from "../models/repartidor.js";
import Producto from "../models/producto.js";

// Función de ayuda para calcular el total del pedido, validar productos y obtener precios reales.
const calcularTotalYValidarProductos = async (productos) => {
    let totalCalculado = 0;

    // 1. Obtener los IDs de los productos que son válidos y tienen cantidad > 0
    const productoIds = productos
        .filter(item => item.producto && item.cantidad > 0)
        .map(item => item.producto);

    if (productoIds.length === 0) {
        return { total: 0, productos: [] };
    }

    // 2. Buscar los productos en la base de datos para obtener el precio real
    const productosDB = await Producto.find({
        _id: { $in: productoIds },
        disponible: true
    }).select('precio nombre');

    const productoMap = new Map();
    productosDB.forEach(prod => {
        productoMap.set(prod._id.toString(), {
            precio: prod.precio,
            nombre: prod.nombre
        });
    });

    // 3. Crear el arreglo final de productos y calcular el total
    const productosFinales = [];

    for (const item of productos) {
        const infoProducto = productoMap.get(item.producto?.toString());

        if (infoProducto) {
            const cantidad = item.cantidad > 0 ? item.cantidad : 1;
            const precioUnitario = infoProducto.precio;

            // 💡 CÁLCULO DEL TOTAL: Cantidad * Precio
            totalCalculado += precioUnitario * cantidad;

            // Estructura final que se guardará en el subdocumento del pedido
            productosFinales.push({
                producto: item.producto,
                nombre: infoProducto.nombre,
                cantidad: cantidad,
                precio: precioUnitario
            });
        }
    }

    return { total: totalCalculado, productos: productosFinales };
}

// Crear pedido con asignación automática de repartidor
export const crearPedido = async (req, res) => {
    try {
        let datosPedido = req.body;

        //  PASO DE VALIDACIÓN Y CÁLCULO
        if (!datosPedido.productos || datosPedido.productos.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Se requiere al menos un producto para crear el pedido"
            });
        }

        const { total, productos: productosValidados } = await calcularTotalYValidarProductos(datosPedido.productos);

        if (productosValidados.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Ninguno de los productos especificados es válido o está disponible."
            });
        }

        datosPedido.productos = productosValidados;
        datosPedido.total = total;

        //  Asignación de repartidor (lógica existente)
        const repartidorDisponible = await Repartidor.findOne({
            zona: datosPedido.zona,
            disponible: true,
            activo: true
        }).sort({ pedidosEntregados: 1 });

        if (repartidorDisponible) {
            datosPedido.repartidor = repartidorDisponible._id;
            datosPedido.estado = 'asignado';
            datosPedido.fechaAsignacion = new Date();
        }

        const pedido = await Pedido.create(datosPedido);

        // Poblar la información para la respuesta
        await pedido.populate('repartidor', 'nombre telefono zona vehiculo');

        res.status(201).json({
            success: true,
            message: repartidorDisponible
                ? `Pedido creado y asignado a ${repartidorDisponible.nombre}`
                : "Pedido creado. Sin repartidor disponible en esta zona",
            data: pedido
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Error al crear pedido",
            error: error.message
        });
    }
};

// Listar todos los pedidos con populate
export const listarPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate('repartidor', 'nombre telefono zona disponible')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: pedidos.length,
            data: pedidos
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error al listar pedidos",
            error: error.message
        });
    }
};

// Obtener un pedido por ID
export const obtenerPedido = async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id)
            .populate('repartidor', 'nombre telefono zona vehiculo')
            .populate('productos.producto', 'nombre precio');

        if (!pedido) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado"
            });
        }

        res.json({
            success: true,
            data: pedido
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error al obtener pedido",
            error: error.message
        });
    }
};

// Actualizar pedido
export const actualizarPedido = async (req, res) => {
    try {
        let updateData = req.body;

        // 🚨 PASO DE VALIDACIÓN Y CÁLCULO
        if (updateData.productos) {
            const { total, productos: productosValidados } = await calcularTotalYValidarProductos(updateData.productos);

            if (productosValidados.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Ninguno de los productos especificados para la actualización es válido o está disponible."
                });
            }

            updateData.productos = productosValidados;
            updateData.total = total; // Se asigna el total calculado
        }
        // Nota: El hook pre('save') en pedido.js también recalcula el total, lo cual es una buena redundancia.

        const pedido = await Pedido.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).populate('repartidor');

        if (!pedido) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado"
            });
        }

        res.json({
            success: true,
            message: "Pedido actualizado",
            data: pedido
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Error al actualizar pedido",
            error: error.message
        });
    }
};

// Eliminar pedido
export const eliminarPedido = async (req, res) => {
    try {
        const pedido = await Pedido.findByIdAndDelete(req.params.id);

        if (!pedido) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado"
            });
        }

        res.json({
            success: true,
            message: "Pedido eliminado",
            data: pedido
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error al eliminar pedido",
            error: error.message
        });
    }
};

// 🆕 FUNCIÓN EXTRA: Reasignar repartidor manualmente
export const asignarRepartidor = async (req, res) => {
    try {
        const { pedidoId, repartidorId } = req.body;

        const pedido = await Pedido.findByIdAndUpdate(
            pedidoId,
            {
                repartidor: repartidorId,
                estado: 'asignado',
                fechaAsignacion: new Date()
            },
            { new: true }
        ).populate('repartidor');

        if (!pedido) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado"
            });
        }

        res.json({
            success: true,
            message: "Repartidor asignado correctamente",
            data: pedido
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Error al asignar repartidor",
            error: error.message
        });
    }
};