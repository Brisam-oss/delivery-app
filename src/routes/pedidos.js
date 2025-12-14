import { Router } from "express";
import { 
    crearPedido, 
    listarPedidos, 
    obtenerPedido, 
    actualizarPedido, 
    eliminarPedido 
} from "../controllers/pedidoCtrl.js";

const router = Router();

// Rutas CRUD
router.get("/", listarPedidos);
router.post("/", crearPedido);
router.get("/:id", obtenerPedido);
router.put("/:id", actualizarPedido);
router.delete("/:id", eliminarPedido);

export default router;