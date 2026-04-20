const express = require('express');
const router = express.Router();
const db = require('../db');

const daireNoRegex = /^[A-D]([1-9]|[1-2][0-9]|3[0-4])$/;
const plakaRegex = /^[0-9]{2}[A-Z]{1,3}[0-9]{2,5}$/;
const telRegex = /^05[0-9]{9}$/;

// Tüm daireler (araçlarıyla birlikte)
router.get('/', (req, res) => {
    const daireler = db.prepare(`
        SELECT d.*, GROUP_CONCAT(a.plaka) as plakalar
        FROM daireler d
        LEFT JOIN araclar a ON a.daire_id = d.id
        GROUP BY d.id
        ORDER BY d.blok, d.sira_no
    `).all();

    const result = daireler.map(d => ({
        ...d,
        plakalar: d.plakalar ? d.plakalar.split(',') : []
    }));

    res.json(result);
});

// Daire ekle
router.post('/', (req, res) => {
    const { daire_no, sahip_ad, sahip_tel, plaka1, plaka2 } = req.body;

    if (!daireNoRegex.test(daire_no))
        return res.status(400).json({ error: 'Geçersiz daire numarası' });
    if (!sahip_ad?.trim())
        return res.status(400).json({ error: 'Ad soyad zorunlu' });
    if (!telRegex.test(sahip_tel))
        return res.status(400).json({ error: 'Geçersiz telefon numarası' });
    if (!plakaRegex.test(plaka1))
        return res.status(400).json({ error: 'Geçersiz birinci plaka' });
    if (plaka2 && !plakaRegex.test(plaka2))
        return res.status(400).json({ error: 'Geçersiz ikinci plaka' });
    if (plaka2 && plaka1 === plaka2)
        return res.status(400).json({ error: 'İki plaka aynı olamaz' });

    const blok = daire_no[0];
    const sira_no = parseInt(daire_no.slice(1));

    const insertDaire = db.transaction(() => {
        const existing = db.prepare('SELECT id FROM daireler WHERE daire_no = ?').get(daire_no);
        if (existing) throw new Error('Bu daire zaten kayıtlı');

        if (db.prepare('SELECT id FROM araclar WHERE plaka = ?').get(plaka1))
            throw new Error(`${plaka1} plakası başka bir daireye kayıtlı`);
        if (plaka2 && db.prepare('SELECT id FROM araclar WHERE plaka = ?').get(plaka2))
            throw new Error(`${plaka2} plakası başka bir daireye kayıtlı`);

        const { lastInsertRowid } = db.prepare(
            'INSERT INTO daireler (daire_no, blok, sira_no, sahip_ad, sahip_tel) VALUES (?, ?, ?, ?, ?)'
        ).run(daire_no, blok, sira_no, sahip_ad.trim(), sahip_tel);

        db.prepare('INSERT INTO araclar (daire_id, plaka) VALUES (?, ?)').run(lastInsertRowid, plaka1);
        if (plaka2) db.prepare('INSERT INTO araclar (daire_id, plaka) VALUES (?, ?)').run(lastInsertRowid, plaka2);

        return lastInsertRowid;
    });

    try {
        const id = insertDaire();
        res.status(201).json({ id, message: 'Daire başarıyla eklendi' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Daire güncelle
router.put('/:id', (req, res) => {
    const { sahip_ad, sahip_tel, plaka1, plaka2 } = req.body;
    const { id } = req.params;

    const daire = db.prepare('SELECT * FROM daireler WHERE id = ?').get(id);
    if (!daire) return res.status(404).json({ error: 'Daire bulunamadı' });

    if (sahip_tel && !telRegex.test(sahip_tel))
        return res.status(400).json({ error: 'Geçersiz telefon numarası' });
    if (plaka1 && !plakaRegex.test(plaka1))
        return res.status(400).json({ error: 'Geçersiz birinci plaka' });
    if (plaka2 && !plakaRegex.test(plaka2))
        return res.status(400).json({ error: 'Geçersiz ikinci plaka' });

    const update = db.transaction(() => {
        if (sahip_ad || sahip_tel) {
            db.prepare('UPDATE daireler SET sahip_ad = COALESCE(?, sahip_ad), sahip_tel = COALESCE(?, sahip_tel) WHERE id = ?')
                .run(sahip_ad?.trim() || null, sahip_tel || null, id);
        }

        if (plaka1 || plaka2) {
            const plakalar = [plaka1, plaka2].filter(Boolean);
            if (plakalar.length > 2) throw new Error('Maksimum 2 plaka eklenebilir');

            for (const plaka of plakalar) {
                const existing = db.prepare('SELECT id, daire_id FROM araclar WHERE plaka = ?').get(plaka);
                if (existing && existing.daire_id != id) throw new Error(`${plaka} başka bir daireye kayıtlı`);
            }

            db.prepare('DELETE FROM araclar WHERE daire_id = ?').run(id);
            for (const plaka of plakalar) {
                db.prepare('INSERT INTO araclar (daire_id, plaka) VALUES (?, ?)').run(id, plaka);
            }
        }
    });

    try {
        update();
        res.json({ message: 'Daire güncellendi' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Daire sil
router.delete('/:id', (req, res) => {
    const result = db.prepare('DELETE FROM daireler WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Daire bulunamadı' });
    res.json({ message: 'Daire silindi' });
});

module.exports = router;
