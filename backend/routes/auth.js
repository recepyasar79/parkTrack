const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

// Giriş
router.post('/giris', (req, res) => {
    const { kullanici_adi, sifre } = req.body;
    if (!kullanici_adi || !sifre)
        return res.status(400).json({ error: 'Kullanıcı adı ve şifre zorunlu' });

    const kullanici = db.prepare('SELECT * FROM kullanicilar WHERE kullanici_adi = ?').get(kullanici_adi);
    if (!kullanici)
        return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı' });

    const gecerli = bcrypt.compareSync(sifre, kullanici.sifre_hash);
    if (!gecerli)
        return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı' });

    const token = jwt.sign(
        { id: kullanici.id, kullanici_adi: kullanici.kullanici_adi, rol: kullanici.rol },
        JWT_SECRET,
        { expiresIn: '12h' }
    );

    res.json({ token, kullanici: { id: kullanici.id, kullanici_adi: kullanici.kullanici_adi, rol: kullanici.rol } });
});

module.exports = router;
