const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'parktrack-gizli-anahtar-2024';

function authMiddleware(req, res, next) {
    const header = req.headers['authorization'];
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Yetkisiz erişim. Lütfen giriş yapın.' });
    }
    const token = header.split(' ')[1];
    try {
        req.kullanici = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ error: 'Oturum süresi doldu. Lütfen tekrar giriş yapın.' });
    }
}

module.exports = { authMiddleware, JWT_SECRET };
