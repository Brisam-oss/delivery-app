
// Middleware para verificar autenticación
export const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    res.status(401).json({
        success: false,
        message: "No autenticado. Por favor inicia sesión.",
        authenticated: false
    });
};

// Middleware para verificar rol de admin
export const isAdmin = (req, res, next) => {
    if (req.isAuthenticated() && req.user.rol === 'admin') {
        return next();
    }
    res.status(403).json({
        success: false,
        message: "Acceso denegado. Se requiere rol de administrador."
    });
};

// Middleware para verificar rol de dispatcher o admin
export const isDispatcher = (req, res, next) => {
    if (req.isAuthenticated() && (req.user.rol === 'dispatcher' || req.user.rol === 'admin')) {
        return next();
    }
    res.status(403).json({
        success: false,
        message: "Acceso denegado. Se requiere rol de dispatcher o admin."
    });
};



