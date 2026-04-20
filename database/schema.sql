CREATE TABLE IF NOT EXISTS kullanicilar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kullanici_adi TEXT UNIQUE NOT NULL,
    sifre_hash TEXT NOT NULL,
    rol TEXT CHECK(rol IN ('yonetici','guvenlik')) NOT NULL DEFAULT 'guvenlik',
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS daireler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daire_no TEXT UNIQUE NOT NULL,
    blok CHAR(1) CHECK(blok IN ('A','B','C','D')),
    sira_no INTEGER CHECK(sira_no BETWEEN 1 AND 34),
    sahip_ad TEXT NOT NULL,
    sahip_tel TEXT NOT NULL,
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS araclar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daire_id INTEGER NOT NULL,
    plaka TEXT UNIQUE NOT NULL,
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daire_id) REFERENCES daireler(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS gunluk_kontroller (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kontrol_tarihi DATE NOT NULL,
    plaka TEXT NOT NULL,
    foto_url TEXT,
    yukleme_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ihlaller (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kontrol_tarihi DATE NOT NULL,
    daire_no TEXT NOT NULL,
    plaka_sayisi INTEGER,
    ihlal_tipi TEXT
);
