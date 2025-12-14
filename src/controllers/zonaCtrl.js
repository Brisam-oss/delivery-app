import Zona from "../models/Zona.js";

// Crear zona
export const crearZona = async (req, res) => {
    try {
        const zona = await Zona.create(req.body);
        res.status(201).json({ 
            success: true,
            message: "Zona creada correctamente",
            data: zona 
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            message: "Error al crear zona",
            error: error.message 
        });
    }
};

// Listar todas las zonas
export const listarZonas = async (req, res) => {
    try {
        const zonas = await Zona.find({ activa: true }).sort({ nombre: 1 });
        
        res.json({ 
            success: true,
            count: zonas.length,
            data: zonas 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al listar zonas",
            error: error.message 
        });
    }
};

// Obtener una zona por ID
export const obtenerZona = async (req, res) => {
    try {
        const zona = await Zona.findById(req.params.id);
        
        if (!zona) {
            return res.status(404).json({ 
                success: false,
                message: "Zona no encontrada" 
            });
        }
        
        res.json({ 
            success: true,
            data: zona 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al obtener zona",
            error: error.message 
        });
    }
};

// Actualizar zona
export const actualizarZona = async (req, res) => {
    try {
        const zona = await Zona.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { 
                new: true, 
                runValidators: true 
            }
        );
        
        if (!zona) {
            return res.status(404).json({ 
                success: false,
                message: "Zona no encontrada" 
            });
        }
        
        res.json({ 
            success: true,
            message: "Zona actualizada",
            data: zona 
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            message: "Error al actualizar zona",
            error: error.message 
        });
    }
};

// Eliminar zona
export const eliminarZona = async (req, res) => {
    try {
        const zona = await Zona.findByIdAndDelete(req.params.id);
        
        if (!zona) {
            return res.status(404).json({ 
                success: false,
                message: "Zona no encontrada" 
            });
        }
        
        res.json({ 
            success: true,
            message: "Zona eliminada",
            data: zona 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al eliminar zona",
            error: error.message 
        });
    }
};
