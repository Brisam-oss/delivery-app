import Repartidor from "../models/repartidor.js";
import Pedido from "../models/pedido.js";

// Función auxiliar para asignar pedidos pendientes a un repartidor
async function asignarPedidosPendientes(repartidor) {
    try {
        // Buscar pedidos pendientes en la misma zona del repartidor
        const pedidosPendientes = await Pedido.find({
            zona: repartidor.zona,
            estado: 'pendiente',
            repartidor: null
        }).sort({ createdAt: 1 }); // Más antiguos primero
        
        if (pedidosPendientes.length > 0) {
            // Asignar el primer pedido pendiente al repartidor
            const pedido = pedidosPendientes[0];
            pedido.repartidor = repartidor._id;
            pedido.estado = 'asignado';
            pedido.fechaAsignacion = new Date();
            await pedido.save();
            
            console.log(`✅ Pedido ${pedido._id} asignado automáticamente a ${repartidor.nombre}`);
            return pedido;
        }
        
        return null;
    } catch (error) {
        console.error('Error asignando pedidos pendientes:', error);
        return null;
    }
}

// Crear repartidor
export const crearRepartidor = async (req, res) => {
    try {
        const repartidor = await Repartidor.create(req.body);
        
        // 🔄 Si el repartidor está disponible, buscar pedidos pendientes
        let pedidoAsignado = null;
        if (repartidor.disponible && repartidor.activo) {
            pedidoAsignado = await asignarPedidosPendientes(repartidor);
        }
        
        res.status(201).json({ 
            success: true,
            message: pedidoAsignado 
                ? `Repartidor registrado y asignado automáticamente a un pedido pendiente`
                : "Repartidor registrado correctamente",
            data: repartidor,
            pedidoAsignado: pedidoAsignado ? pedidoAsignado._id : null
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            message: "Error al crear repartidor",
            error: error.message 
        });
    }
};

// Listar todos los repartidores
export const listarRepartidores = async (req, res) => {
    try {
        const { zona, disponible } = req.query;
        let filtro = {};
        
        if (zona) filtro.zona = zona;
        if (disponible !== undefined) filtro.disponible = disponible === 'true';
        
        const repartidores = await Repartidor.find(filtro).sort({ nombre: 1 });
        
        res.json({ 
            success: true,
            count: repartidores.length,
            data: repartidores 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al listar repartidores",
            error: error.message 
        });
    }
};

// Obtener un repartidor por ID
export const obtenerRepartidor = async (req, res) => {
    try {
        const repartidor = await Repartidor.findById(req.params.id);
        
        if (!repartidor) {
            return res.status(404).json({ 
                success: false,
                message: "Repartidor no encontrado" 
            });
        }
        
        res.json({ 
            success: true,
            data: repartidor 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al obtener repartidor",
            error: error.message 
        });
    }
};

// Actualizar repartidor
export const actualizarRepartidor = async (req, res) => {
    try {
        const repartidorAnterior = await Repartidor.findById(req.params.id);
        
        if (!repartidorAnterior) {
            return res.status(404).json({ 
                success: false,
                message: "Repartidor no encontrado" 
            });
        }
        
        const repartidor = await Repartidor.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { 
                new: true, 
                runValidators: true 
            }
        );
        
        // 🔄 Verificar si el repartidor cambió a disponible o cambió de zona
        let pedidoAsignado = null;
        const cambioADisponible = !repartidorAnterior.disponible && repartidor.disponible;
        const cambioDeZona = repartidorAnterior.zona !== repartidor.zona;
        
        if ((cambioADisponible || cambioDeZona) && repartidor.disponible && repartidor.activo) {
            pedidoAsignado = await asignarPedidosPendientes(repartidor);
        }
        
        res.json({ 
            success: true,
            message: pedidoAsignado 
                ? "Repartidor actualizado y asignado automáticamente a un pedido pendiente"
                : "Repartidor actualizado",
            data: repartidor,
            pedidoAsignado: pedidoAsignado ? pedidoAsignado._id : null
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            message: "Error al actualizar repartidor",
            error: error.message 
        });
    }
};

// Eliminar repartidor
export const eliminarRepartidor = async (req, res) => {
    try {
        const repartidor = await Repartidor.findByIdAndDelete(req.params.id);
        
        if (!repartidor) {
            return res.status(404).json({ 
                success: false,
                message: "Repartidor no encontrado" 
            });
        }
        
        // 🔄 Liberar pedidos asignados a este repartidor
        await Pedido.updateMany(
            { repartidor: req.params.id, estado: { $in: ['asignado', 'pendiente'] } },
            { 
                $set: { 
                    repartidor: null, 
                    estado: 'pendiente',
                    fechaAsignacion: null 
                } 
            }
        );
        
        res.json({ 
            success: true,
            message: "Repartidor eliminado y pedidos liberados",
            data: repartidor 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al eliminar repartidor",
            error: error.message 
        });
    }
};