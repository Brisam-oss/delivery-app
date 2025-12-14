import mongoose from "mongoose";

const ZonaSchema = new mongoose.Schema({
    nombre: { 
        type: String, 
        required: [true, 'El nombre de la zona es requerido'],
        unique: true 
    },
    descripcion: { 
        type: String 
    },
    activa: { 
        type: Boolean, 
        default: true 
    }
}, { 
    timestamps: true 
});

export default mongoose.model("Zona", ZonaSchema);