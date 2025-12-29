const jwt = require('jsonwebtoken');
const SECRET_KEY = 'rahasia_dapur_mama_wiwit'; // Kunci rahasia token

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Mengambil token

    if (!token) return res.status(401).json({ message: "Akses Ditolak (Unauthorized)" });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ message: "Token Invalid atau Expired" });
        req.user = user;
        next();
    });
};

const verifyRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Anda tidak memiliki akses (Forbidden)" });
        }
        next();
    };
};

module.exports = { verifyToken, verifyRole, SECRET_KEY };