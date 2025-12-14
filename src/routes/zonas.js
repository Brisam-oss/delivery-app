import { Router } from "express";
import { 
    crearZona, 
    listarZonas, 
    obtenerZona, 
    actualizarZona, 
    eliminarZona 
} from "../controllers/zonaCtrl.js";

const router = Router();

// Rutas CRUD
router.get("/", listarZonas);
router.post("/", crearZona);
router.get("/:id", obtenerZona);
router.put("/:id", actualizarZona);
router.delete("/:id", eliminarZona);

export default router;