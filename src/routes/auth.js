
import { Router } from "express";
import passport from "passport";

const router = Router();

// Iniciar login con Google
router.get("/google",
    passport.authenticate("google", {
        scope: ["profile", "email"]
    })
);

// Callback de Google
router.get("/google/callback",
    passport.authenticate("google", {
        failureRedirect: "/login.html?error=true"
    }),
    (req, res) => {
        // Redirección exitosa
        res.redirect("/index.html");
    }
);

// Verificar autenticación
router.get("/check", (req, res) => {
    if (req.isAuthenticated()) {
        res.json({
            authenticated: true,
            user: {
                id: req.user._id,
                nombre: req.user.nombre,
                email: req.user.email,
                rol: req.user.rol,
                avatar: req.user.avatar
            }
        });
    } else {
        res.json({ authenticated: false });
    }
});

// Logout
router.post("/logout", (req, res) => {
    req.logout((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error al cerrar sesión"
            });
        }
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Error al destruir sesión"
                });
            }
            res.clearCookie('connect.sid');
            res.json({
                success: true,
                message: "Sesión cerrada correctamente"
            });
        });
    });
});

export default router;
