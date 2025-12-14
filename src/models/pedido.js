import mongoose from "mongoose";

const PedidoSchema = new mongoose.Schema({
    cliente: {
        type: String,
        required: [true, 'El nombre del cliente es requerido']
    },
    telefono: {
        type: String
    },
    direccion: {
        type: String,
        required: [true, 'La dirección es requerida']
    },
    zona: {
        type: String,
        required: [true, 'La zona es requerida']
    },

    // Productos del pedido
    productos: [{
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Producto'
        },
        nombre: String,
        cantidad: { type: Number, default: 1 },
        precio: Number
    }],

    total: {
        type: Number,
        default: 0
    },

    // Repartidor asignado
    repartidor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Repartidor',
        default: null
    },

    estado: {
        type: String,
        enum: ['pendiente', 'asignado', 'en_camino', 'entregado', 'cancelado'],
        default: 'pendiente'
    },

    notas: {
        type: String
    },

    fechaAsignacion: {
        type: Date
    },
    fechaEntrega: {
        type: Date
    },

    calificacion: {
        type: Number,
        min: 1,
        max: 5
    }

}, {
    timestamps: true
});

// Índices para fragmentación y optimización
PedidoSchema.index({ zona: 1, estado: 1 });
PedidoSchema.index({ repartidor: 1 });

// Calcular total antes de guardar
PedidoSchema.pre('save', function (next) {
    if (this.productos && this.productos.length > 0) {
        this.total = this.productos.reduce((sum, item) => {
            return sum + (item.precio * item.cantidad);
        }, 0);
    }
    next();
});

export default mongoose.model("Pedido", PedidoSchema, "pedido");