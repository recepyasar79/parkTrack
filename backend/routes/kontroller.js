const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');

const storage = multer.diskStorage({
    destination: path.join(__dirname, '../../uploads'),
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Fotoğraf yükle
router.post('/foto-upload', upload.array('photos', 500), (req, res) => {
    const { kontrol_tarihi } = req.body;
    const tarih = kontrol_tarihi || new Date().toISOString().split('T')[0];

    const insertPhoto = db.prepare(
        'INSERT INTO gunluk_kontroller (kontrol_tarihi, plaka, foto_url) VALUES (?, ?, ?)'
    );

    const insertMany = db.transaction((files) => {
        for (const file of files) {
            insertPhoto.run(tarih, '', `/uploads/${file.filename}`);
        }
    });

    insertMany(req.files);
    res.json({ message: `${req.files.length} fotoğraf yüklendi`, tarih });
});

// Plaka kaydet (OCR sonucu)
router.post('/plaka-kaydet', (req, res) => {
    const { kontrol_id, plaka } = req.body;
    if (!plaka) return res.status(400).json({ error: 'Plaka zorunlu' });

    db.prepare('UPDATE gunluk_kontroller SET plaka = ? WHERE id = ?').run(plaka.toUpperCase(), kontrol_id);
    res.json({ message: 'Plaka kaydedildi' });
});

// Plakaları toplu kaydet
router.post('/plakalar-kaydet', (req, res) => {
    const { plakalar, kontrol_tarihi } = req.body;
    const tarih = kontrol_tarihi || new Date().toISOString().split('T')[0];

    const insert = db.prepare(
        'INSERT INTO gunluk_kontroller (kontrol_tarihi, plaka) VALUES (?, ?)'
    );

    const insertMany = db.transaction((list) => {
        for (const plaka of list) {
            insert.run(tarih, plaka.toUpperCase().trim());
        }
    });

    insertMany(plakalar);
    res.json({ message: `${plakalar.length} plaka kaydedildi` });
});

// İhlalleri analiz et
router.post('/analiz-et', (req, res) => {
    const { kontrol_tarihi } = req.body;
    const tarih = kontrol_tarihi || new Date().toISOString().split('T')[0];

    const bugunPlakalar = db.prepare(
        'SELECT DISTINCT plaka FROM gunluk_kontroller WHERE kontrol_tarihi = ? AND plaka != ?'
    ).all(tarih, '').map(r => r.plaka);

    const ihlalYapanDaireler = [];
    const kayitsizPlakalar = [];
    const daireAracSayisi = {};

    for (const plaka of bugunPlakalar) {
        const arac = db.prepare(`
            SELECT a.plaka, d.daire_no, d.sahip_ad, d.sahip_tel
            FROM araclar a
            JOIN daireler d ON d.id = a.daire_id
            WHERE a.plaka = ?
        `).get(plaka);

        if (!arac) {
            kayitsizPlakalar.push(plaka);
            continue;
        }

        if (!daireAracSayisi[arac.daire_no]) {
            daireAracSayisi[arac.daire_no] = { ...arac, plakalar: [] };
        }
        daireAracSayisi[arac.daire_no].plakalar.push(plaka);
    }

    for (const [daire_no, data] of Object.entries(daireAracSayisi)) {
        if (data.plakalar.length > 1) {
            ihlalYapanDaireler.push({
                daire_no,
                sahip_ad: data.sahip_ad,
                sahip_tel: data.sahip_tel,
                plaka_sayisi: data.plakalar.length,
                plakalar: data.plakalar
            });
        }
    }

    // İhlalleri kaydet
    const insertIhlal = db.prepare(
        'INSERT INTO ihlaller (kontrol_tarihi, daire_no, plaka_sayisi, ihlal_tipi) VALUES (?, ?, ?, ?)'
    );

    const saveIhlaller = db.transaction(() => {
        db.prepare('DELETE FROM ihlaller WHERE kontrol_tarihi = ?').run(tarih);
        for (const i of ihlalYapanDaireler) {
            insertIhlal.run(tarih, i.daire_no, i.plaka_sayisi, 'COKLU_ARAC');
        }
        for (const p of kayitsizPlakalar) {
            insertIhlal.run(tarih, 'KAYITSIZ', 1, p);
        }
    });

    saveIhlaller();

    res.json({
        tarih,
        toplam_kontrol: bugunPlakalar.length,
        ihlal_sayisi: ihlalYapanDaireler.length,
        kayitsiz_sayisi: kayitsizPlakalar.length,
        ihlalYapanDaireler,
        kayitsizPlakalar
    });
});

// İhlalleri listele
router.get('/ihlaller', (req, res) => {
    const { tarih } = req.query;
    const query = tarih
        ? 'SELECT * FROM ihlaller WHERE kontrol_tarihi = ? ORDER BY ihlal_tipi, daire_no'
        : 'SELECT * FROM ihlaller ORDER BY kontrol_tarihi DESC, ihlal_tipi, daire_no';

    const ihlaller = tarih
        ? db.prepare(query).all(tarih)
        : db.prepare(query).all();

    res.json(ihlaller);
});

// Günlük kontrol listesi
router.get('/gunluk', (req, res) => {
    const { tarih } = req.query;
    const bugun = tarih || new Date().toISOString().split('T')[0];

    const kayitlar = db.prepare(
        'SELECT * FROM gunluk_kontroller WHERE kontrol_tarihi = ? ORDER BY yukleme_zamani'
    ).all(bugun);

    res.json({ tarih: bugun, toplam: kayitlar.length, kayitlar });
});

module.exports = router;
