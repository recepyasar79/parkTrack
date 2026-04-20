# CLAUDE.md - Site Otopark Yönetim Sistemi (ParkTrack)

## Proje Bilgileri
- **Proje Adı:** ParkTrack - Site Otopark Yönetim Sistemi
- **Amaç:** Site içindeki araç park düzenini otomatikleştirerek her dairenin sadece 1 aracının gece konaklamasını sağlamak
- **Hedef Kullanıcılar:** Güvenlik görevlileri, site yöneticileri

## İş Kuralları (KRİTİK)
1. Her daireye **en fazla 2** araç plakası tanımlanabilir
2. Her daireye ait tanımlı 2 araçtan **sadece 1 tanesi** gece konaklaması yapabilir
3. Kontrol saati: **Akşam 20:00 (8 PM)**
4. Bloklar: **A, B, C, D** (4 blok)
5. Her blokta: **34 daire** (toplam 136 daire)
6. Daire formatı: `{Blok}{SıraNo}` örn: B3, A21, D34

## Teknoloji Stack'i
### Önerilen Yapı (Web Tabanlı - Mobil First)
- **Frontend:** React + Vite + TailwindCSS
- **Backend:** Node.js + Express veya Python + FastAPI
- **Veritabanı:** SQLite (hafif) veya PostgreSQL
- **Görsel İşleme:** Tesseract.js (OCR ile plaka tanıma)
- **Kamera:** getUserMedia API

## Proje Yapısı
parktrack/
├── frontend/
│ ├── src/
│ │ ├── components/
│ │ │ ├── DaireForm.jsx
│ │ │ ├── AracListesi.jsx
│ │ │ ├── FotoYukleme.jsx
│ │ │ ├── IhlalListesi.jsx
│ │ │ └── AramaFiltre.jsx
│ │ ├── pages/
│ │ │ ├── DaireYonetimi.jsx
│ │ │ ├── AracListesi.jsx
│ │ │ ├── GunlukKontrol.jsx
│ │ │ └── Raporlar.jsx
│ │ ├── services/
│ │ │ ├── api.js
│ │ │ ├── plateOCR.js
│ │ │ └── validation.js
│ │ └── utils/
│ │ ├── formatters.js
│ │ └── constants.js
│ └── package.json
├── backend/
│ ├── models/
│ │ ├── Daire.js
│ │ ├── Arac.js
│ │ └── Kontrol.js
│ ├── routes/
│ │ ├── daireler.js
│ │ ├── kontroller.js
│ │ └── raporlar.js
│ └── server.js
└── database/
└── schema.sql

text

## Veritabanı Şeması (SQLite)
```sql
-- Daireler tablosu
CREATE TABLE daireler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daire_no TEXT UNIQUE NOT NULL,
    blok CHAR(1) CHECK(blok IN ('A','B','C','D')),
    sıra_no INTEGER CHECK(sıra_no BETWEEN 1 AND 34),
    sahip_ad TEXT NOT NULL,
    sahip_tel TEXT NOT NULL,
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Araçlar tablosu
CREATE TABLE araclar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daire_id INTEGER NOT NULL,
    plaka TEXT UNIQUE NOT NULL,
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daire_id) REFERENCES daireler(id)
);

-- Günlük kontroller
CREATE TABLE gunluk_kontroller (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kontrol_tarihi DATE NOT NULL,
    plaka TEXT NOT NULL,
    foto_url TEXT,
    yukleme_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- İhlaller
CREATE TABLE ihlaller (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kontrol_tarihi DATE NOT NULL,
    daire_no TEXT NOT NULL,
    plaka_sayisi INTEGER,
    ihlal_tipi TEXT
);
API Endpoints
text
GET    /api/daireler              - Tüm daireler
POST   /api/daireler              - Daire ekle
PUT    /api/daireler/:id          - Daire güncelle
DELETE /api/daireler/:id          - Daire sil
GET    /api/araclar/daire/:id     - Dairenin araçları
POST   /api/kontroller/foto-upload     - Fotoğraf yükle
POST   /api/kontroller/analiz-et       - İhlalleri tespit et
GET    /api/kontroller/ihlaller        - İhlalleri listele
Validasyon Kuralları
javascript
// Daire No: A1'den D34'e kadar
const daireNoRegex = /^[A-D]([1-9]|[1-2][0-9]|3[0-4])$/;

// Plaka formatı (basit)
const plakaRegex = /^[0-9]{2}[A-Z]{1,3}[0-9]{2,4}$/;

// Telefon formatı (10 haneli)
const telRegex = /^05[0-9]{9}$/;
Ana Ekranlar
1. Daire/Plaka Tanımlama Formu
Alanlar:

Daire No (dropdown: A1-A34, B1-B34, C1-C34, D1-D34)

Ad Soyad (text input, required)

Telefon (tel input, maskeli, required)

Plaka (text input, required)
Plaka (text input, optional)
Kayıt zamanı (otomatik)

Kurallar:

Aynı plaka farklı daireye kaydedilemez

Bir daireye maksimum 2 plaka

2. Tüm Araç Listesi
Özellikler:

Tablo görünümü

Arama kutusu (plaka, ad, daire no)

Blok filtresi (A/B/C/D)

Export butonu (Excel/CSV)

3. Fotoğraf Yükleme (Güvenlik Görevlisi)
Özellikler:

Kamera ile fotoğraf çek

Toplu yükleme

Yükleme ilerleme çubuğu

Yüklenen fotoğraf sayacı

4. İhlal Raporu
"Akşam Kontrolünü Tamamla" butonu yapınca:

Hangidairede 1'den fazla araç var listesi

Kayıtsız araçlar listesi

Raporu göster / dışa aktar

İhlal Tespit Mantığı
javascript
function checkViolations(todayPlates) {
    // 1. Her plaka için hangi daireye ait olduğunu bul
    // 2. Daire bazında plaka sayısını hesapla
    // 3. 1'den fazla plakası olan daireleri listele
    // 4. Kayıtlı olmayan plakaları ayrı listele
    return { ihlalYapanDaireler, kayitsizPlakalar };
}
Mobil Uyumluluk (Çok Önemli)
Mobil first tasarım (güvenlik sahada kullanacak)

Büyük butonlar (min 44x44px)

Kamera direkt açılmalı

Offline çalışabilmeli (PWA)

Hızlı Kurulum Komutları
bash
# Backend (Node.js)
mkdir parktrack && cd parktrack
mkdir backend frontend database
cd backend
npm init -y
npm install express sqlite3 cors multer
npm install -D nodemon

# Frontend (React)
cd ../frontend
npm create vite@latest . -- --template react
npm install axios tailwindcss
Environment Variables
env
PORT=3000
DATABASE_URL=./database/parktrack.db
UPLOAD_DIR=./uploads
MAX_PHOTOS=500
Test Listesi
Yeni daire ekleme

Aynı plakayı 2 daireye ekleme (engellemeli)

Bir daireye 3. plaka ekleme (engellemeli)

Fotoğraf yükleme

Plaka tanıma çalışıyor mu

2+ araç ihlali tespiti

Arama/filtre çalışıyor mu

Rapor çıktısı

Gelecek Geliştirmeler
WhatsApp bildirimi (ihlal olunca)

Aylık istatistik raporları

Otomatik plaka tanıma iyileştirmesi

Önemli Notlar
Veri gizliliğine dikkat et (plaka ve telefonlar)

Günlük otomatik yedekleme yap

Güvenlik görevlisine uygulama eğitimi ver