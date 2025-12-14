import mongoose from "mongoose";

const RepartidorSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es requerido']
    },
    telefono: {
        type: String
    },
    disponible: {
        type: Boolean,
        default: true
    },
    zona: {
        type: String,
        required: [true, 'La zona es requerida']
    },
    vehiculo: {
        type: String,
        enum: ['moto', 'bicicleta', 'auto'],
        default: 'moto'
    },
    pedidosEntregados: {
        type: Number,
        default: 0
    },
    calificacion: {
        type: Number,
        default: 5,
        min: 1,
        max: 5
    },
    activo: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

RepartidorSchema.index({ zona: 1, disponible: 1 });
export default mongoose.model("Repartidor", RepartidorSchema, "Repartidores");