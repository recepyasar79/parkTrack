const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = (process.env.VERCEL || process.env.RENDER)
  ? '/tmp/parktrack.db'
  : path.join(__dirname, '../database/parktrack.db');
const schemaPath = path.join(__dirname, '../database/schema.sql');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(schemaPath, 'utf8');
db.exec(schema);

// Varsayılan kullanıcıları oluştur (ilk çalıştırmada)
function seedKullanicilar() {
    const varsayilanlar = [
        { kullanici_adi: process.env.ADMIN_USER || 'yonetici', sifre: process.env.ADMIN_PASS || 'Parktrack2024!', rol: 'yonetici' },
        { kullanici_adi: process.env.GUARD_USER || 'guvenlik', sifre: process.env.GUARD_PASS || 'Guvenlik2024!', rol: 'guvenlik' },
    ];
    const insert = db.prepare('INSERT OR IGNORE INTO kullanicilar (kullanici_adi, sifre_hash, rol) VALUES (?, ?, ?)');
    for (const u of varsayilanlar) {
        insert.run(u.kullanici_adi, bcrypt.hashSync(u.sifre, 10), u.rol);
    }
}
seedKullanicilar();

module.exports = db;
