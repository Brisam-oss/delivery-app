import { Router } from "express";
import { 
    crearRepartidor, 
    listarRepartidores, 
    obtenerRepartidor, 
    actualizarRepartidor, 
    eliminarRepartidor 
} from "../controllers/repartidorCtrl.js";

const router = Router();

// Rutas CRUD
router.get("/", listarRepartidores);
router.post("/", crearRepartidor);
router.get("/:id", obtenerRepartidor);
router.put("/:id", actualizarRepartidor);
router.delete("/:id", eliminarRepartidor);

export default router;