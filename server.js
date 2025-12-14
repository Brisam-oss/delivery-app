import dotenv from "dotenv";
dotenv.config();
import express from "express";
import session from "express-session";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./src/config/database.js";
import passport from "./src/config/passport.js";
import authRoutes from "./src/routes/auth.js";
import pedidoRoutes from "./src/routes/pedidos.js";
import repartidorRoutes from "./src/routes/repartidores.js";
import zonaRoutes from "./src/routes/zonas.js";
import productoRoutes from "./src/routes/productos.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// CORS - Configuración para producción y desarrollo
const allowedOrigins = process.env.NODE_ENV === 'production'
    ? [process.env.PRODUCTION_URL]
    : ['http://localhost:3000'];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sesión
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: process.env.NODE_ENV === 'production', // true en producción (HTTPS)
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
            sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
        }
    })
);

app.use(passport.initialize());
app.use(passport.session());

// Middleware de autenticación
function requireAuth(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect("/login.html");
}

// Rutas públicas
app.use("/api/auth", authRoutes);
app.use(express.static(path.join(__dirname, "public")));

app.get("/login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/", (req, res) => {
    if (req.isAuthenticated()) {
        res.redirect("/index.html");
    } else {
        res.redirect("/login.html");
    }
});

// Rutas API protegidas
app.use("/api/pedidos", requireAuth, pedidoRoutes);
app.use("/api/repartidores", requireAuth, repartidorRoutes);
app.use("/api/zonas", requireAuth, zonaRoutes);
app.use("/api/productos", requireAuth, productoRoutes);

app.get("/index.html", requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/logout", (req, res) => {
    req.logout((err) => {
        if (err) {
            return res.status(500).json({ success: false });
        }
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ success: false });
            }
            res.clearCookie('connect.sid');
            res.json({ success: true });
        });
    });
});

// Iniciar servidor
(async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
            console.log(`🌍 Modo: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error("❌ Error al iniciar servidor:", error);
        process.exit(1);
    }
})();