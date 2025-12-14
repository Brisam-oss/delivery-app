import { Router } from "express";
import Producto from "../models/producto.js";

const router = Router();

// Listar productos
router.get("/", async (req, res) => {
    try {
        const productos = await Producto.find({ disponible: true }).sort({ nombre: 1 });
        res.json({ 
            success: true,
            count: productos.length,
            data: productos 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al listar productos",
            error: error.message 
        });
    }
});

// Crear producto
router.post("/", async (req, res) => {
    try {
        const producto = await Producto.create(req.body);
        res.status(201).json({ 
            success: true,
            message: "Producto creado",
            data: producto 
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            message: "Error al crear producto",
            error: error.message 
        });
    }
});

// Obtener producto por ID
router.get("/:id", async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);
        
        if (!producto) {
            return res.status(404).json({ 
                success: false,
                message: "Producto no encontrado" 
            });
        }
        
        res.json({ 
            success: true,
            data: producto 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al obtener producto",
            error: error.message 
        });
    }
});

// Actualizar producto
router.put("/:id", async (req, res) => {
    try {
        const producto = await Producto.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );
        
        if (!producto) {
            return res.status(404).json({ 
                success: false,
                message: "Producto no encontrado" 
            });
        }
        
        res.json({ 
            success: true,
            message: "Producto actualizado",
            data: producto 
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            message: "Error al actualizar producto",
            error: error.message 
        });
    }
});

// Eliminar producto
router.delete("/:id", async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id);
        
        if (!producto) {
            return res.status(404).json({ 
                success: false,
                message: "Producto no encontrado" 
            });
        }
        
        res.json({ 
            success: true,
            message: "Producto eliminado",
            data: producto 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Error al eliminar producto",
            error: error.message 
        });
    }
});

export default router;