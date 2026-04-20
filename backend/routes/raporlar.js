const express = require('express');
const router = express.Router();
const db = require('../db');

// Özet istatistikler
router.get('/ozet', (req, res) => {
    const toplamDaire = db.prepare('SELECT COUNT(*) as count FROM daireler').get().count;
    const toplamArac = db.prepare('SELECT COUNT(*) as count FROM araclar').get().count;
    const bugun = new Date().toISOString().split('T')[0];
    const bugunIhlal = db.prepare(
        "SELECT COUNT(*) as count FROM ihlaller WHERE kontrol_tarihi = ? AND ihlal_tipi = 'COKLU_ARAC'"
    ).get(bugun).count;
    const bugunKayitsiz = db.prepare(
        "SELECT COUNT(*) as count FROM ihlaller WHERE kontrol_tarihi = ? AND ihlal_tipi != 'COKLU_ARAC'"
    ).get(bugun).count;

    res.json({ toplamDaire, toplamArac, bugunIhlal, bugunKayitsiz });
});

// Blok bazında araç sayısı
router.get('/blok-ozet', (req, res) => {
    const result = db.prepare(`
        SELECT d.blok, COUNT(DISTINCT d.id) as daire_sayisi, COUNT(a.id) as arac_sayisi
        FROM daireler d
        LEFT JOIN araclar a ON a.daire_id = d.id
        GROUP BY d.blok
        ORDER BY d.blok
    `).all();

    res.json(result);
});

// Tüm araç listesi (arama + filtre)
router.get('/araclar', (req, res) => {
    const { ara, blok } = req.query;
    let query = `
        SELECT a.id, a.plaka, d.daire_no, d.blok, d.sira_no, d.sahip_ad, d.sahip_tel
        FROM araclar a
        JOIN daireler d ON d.id = a.daire_id
        WHERE 1=1
    `;
    const params = [];

    if (blok) { query += ' AND d.blok = ?'; params.push(blok); }
    if (ara) {
        query += ' AND (a.plaka LIKE ? OR d.sahip_ad LIKE ? OR d.daire_no LIKE ?)';
        params.push(`%${ara}%`, `%${ara}%`, `%${ara}%`);
    }

    query += ' ORDER BY d.blok, d.sira_no';

    res.json(db.prepare(query).all(...params));
});

module.exports = router;
