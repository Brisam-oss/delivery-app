import mongoose from "mongoose";

const ProductoSchema = new mongoose.Schema({
    nombre: { 
        type: String, 
        required: [true, 'El nombre es requerido'] 
    },
    descripcion: { 
        type: String 
    },
    precio: { 
        type: Number, 
        required: [true, 'El precio es requerido'], 
        min: 0 
    },
    categoria: { 
        type: String 
    },
    disponible: { 
        type: Boolean, 
        default: true 
    }
}, { 
    timestamps: true 
});

export default mongoose.model("Producto", ProductoSchema);