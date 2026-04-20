# CLAUDE.md - Site Otopark Yönetim Sistemi (ParkTrack)

## Proje Bilgileri
- **Proje Adı:** ParkTrack - Site Otopark Yönetim Sistemi
- **Amaç:** Site içindeki araç park düzenini otomatikleştirerek her dairenin sadece 1 aracının gece konaklamasını sağlamak
- **Hedef Kullanıcılar:** Güvenlik görevlileri, site yöneticileri
- **Frontend URL:** https://frontend-smoky-pi-37.vercel.app
- **Backend URL:** https://parktrack-backend.onrender.com
- **GitHub:** https://github.com/recepyasarasiselektronik/parkTrack

## İş Kuralları (KRİTİK)
1. Her daireye **en fazla 2** araç plakası tanımlanabilir
2. Her daireye ait tanımlı 2 araçtan **sadece 1 tanesi** gece konaklaması yapabilir
3. Kontrol saati: **Akşam 20:00 (8 PM)**
4. Bloklar: **A, B, C, D** (4 blok)
5. Her blokta: **34 daire** (toplam 136 daire)
6. Daire formatı: `{Blok}{SıraNo}` örn: B3, A21, D34

## Teknoloji Stack'i (Gerçeklenen)
- **Frontend:** React + Vite + TailwindCSS
- **Backend:** Node.js + Express + better-sqlite3
- **Veritabanı:** SQLite
- **Auth:** JWT (jsonwebtoken + bcryptjs)
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render

## Kimlik Doğrulama (Auth)

### Kullanıcılar
| Kullanıcı Adı | Şifre | Rol |
|---|---|---|
| yonetici | Parktrack2024! | yonetici |
| guvenlik | Guvenlik2024! | guvenlik |

### Akış
- Login: POST `/api/auth/giris` → JWT token (12 saat geçerli)
- Token localStorage'da `parktrack_token` key'i ile saklanır
- Her API isteğinde `api.js` interceptor token'ı `Authorization: Bearer` header'ına ekler
- `AuthContext` session restore işlemi yapar (sayfa yenilenince)

### Kritik Detay — Axios Instance İzolasyonu
`api.js` custom axios instance kullanır. `axios.defaults.headers` global instance'a set edilir ama custom instance bunu **miras almaz**. Bu yüzden token'ı `axios.defaults` yerine `api` instance interceptor'ına eklemek gerekir:
```js
api.interceptors.request.use(config => {
  const token = localStorage.getItem('parktrack_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
```

## Proje Yapısı
```
parktrack/
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # JWT auth state yönetimi
│   │   ├── pages/
│   │   │   ├── Login.jsx              # Giriş ekranı
│   │   │   ├── DaireYonetimi.jsx
│   │   │   ├── AracListesi.jsx
│   │   │   ├── GunlukKontrol.jsx
│   │   │   └── Raporlar.jsx
│   │   ├── services/
│   │   │   └── api.js                 # Axios instance + token interceptor
│   │   └── App.jsx                    # Protected routes + Layout
│   └── package.json
├── backend/
│   ├── middleware/
│   │   └── auth.js                    # JWT doğrulama middleware
│   ├── routes/
│   │   ├── auth.js                    # POST /api/auth/giris
│   │   ├── daireler.js
│   │   ├── kontroller.js
│   │   └── raporlar.js
│   ├── db.js                          # SQLite bağlantısı + seed
│   └── server.js
├── database/
│   └── schema.sql
└── render.yaml                        # Render deployment config
```

## Veritabanı Şeması (SQLite)
```sql
CREATE TABLE daireler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daire_no TEXT UNIQUE NOT NULL,
    blok CHAR(1) CHECK(blok IN ('A','B','C','D')),
    sıra_no INTEGER CHECK(sıra_no BETWEEN 1 AND 34),
    sahip_ad TEXT NOT NULL,
    sahip_tel TEXT NOT NULL,
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE araclar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daire_id INTEGER NOT NULL,
    plaka TEXT UNIQUE NOT NULL,
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daire_id) REFERENCES daireler(id)
);

CREATE TABLE gunluk_kontroller (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kontrol_tarihi DATE NOT NULL,
    plaka TEXT NOT NULL,
    foto_url TEXT,
    yukleme_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ihlaller (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kontrol_tarihi DATE NOT NULL,
    daire_no TEXT NOT NULL,
    plaka_sayisi INTEGER,
    ihlal_tipi TEXT
);

CREATE TABLE kullanicilar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kullanici_adi TEXT UNIQUE NOT NULL,
    sifre_hash TEXT NOT NULL,
    rol TEXT CHECK(rol IN ('yonetici','guvenlik')) NOT NULL DEFAULT 'guvenlik',
    kayit_zamani DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints
```
# Auth (korumasız)
POST   /api/auth/giris             - Giriş yap, JWT döner

# Daireler (JWT gerekli)
GET    /api/daireler               - Tüm daireler
POST   /api/daireler               - Daire ekle
PUT    /api/daireler/:id           - Daire güncelle
DELETE /api/daireler/:id           - Daire sil

# Kontroller (JWT gerekli)
POST   /api/kontroller/foto-upload      - Fotoğraf yükle
POST   /api/kontroller/plakalar-kaydet  - Plakaları kaydet
POST   /api/kontroller/analiz-et        - İhlalleri tespit et
GET    /api/kontroller/ihlaller         - İhlalleri listele
GET    /api/kontroller/gunluk           - Günlük kontrol durumu

# Raporlar (JWT gerekli)
GET    /api/raporlar/ozet          - Genel özet
GET    /api/raporlar/blok-ozet     - Blok bazlı özet
GET    /api/raporlar/araclar       - Araç listesi
```

## Validasyon Kuralları
```js
// Daire No: A1'den D34'e kadar
const daireNoRegex = /^[A-D]([1-9]|[1-2][0-9]|3[0-4])$/;

// Plaka formatı — maksimum 10 karakter
const plakaRegex = /^[0-9]{2}[A-Z]{1,3}[0-9]{2,5}$/;

// Telefon formatı (10 haneli)
const telRegex = /^05[0-9]{9}$/;
```

## Environment Variables

### Backend (Render)
```
NODE_ENV=production
RENDER=true
FRONTEND_URL=https://frontend-smoky-pi-37.vercel.app
JWT_SECRET=<güçlü rastgele değer — Render dashboard'dan ayarlanmalı>
PORT=10000
```

### Frontend (Vercel)
```
VITE_API_URL=https://parktrack-backend.onrender.com/api
```

## Deployment

### Frontend → Vercel
```bash
cd frontend
vercel --prod --token <vercel_token>
```

### Backend → Render
- `render.yaml` dosyası root dizinde tanımlı
- GitHub push sonrası Render otomatik deploy eder
- rootDir: `backend`, build: `npm install`, start: `npm start`

### SQLite Yolu (Önemli)
```js
// db.js — Render/Vercel ortamında /tmp/ kullanılır (yazılabilir alan)
const dbPath = (process.env.VERCEL || process.env.RENDER)
  ? '/tmp/parktrack.db'
  : path.join(__dirname, '../database/parktrack.db');
```

## Ana Ekranlar
1. **Login** — Kullanıcı adı + şifre, JWT alır
2. **Daire/Plaka Tanımlama** — Daire ekle/güncelle/sil, her daireye max 2 plaka
3. **Araç Listesi** — Tablo, arama, blok filtresi
4. **Günlük Kontrol** — Fotoğraf yükle, plakaları kaydet, analiz et, ihlalleri gör
5. **Raporlar** — Özet istatistikler, blok bazlı dağılım

## İhlal Tespit Mantığı
```js
function checkViolations(todayPlates) {
    // 1. Her plaka için hangi daireye ait olduğunu bul
    // 2. Daire bazında plaka sayısını hesapla
    // 3. Birden fazla plakası olan daireleri listele
    // 4. Kayıtlı olmayan plakaları ayrı listele
    return { ihlalYapanDaireler, kayitsizPlakalar };
}
```

## Mobil Uyumluluk
- Mobil first tasarım (güvenlik sahada kullanacak)
- Büyük butonlar (min 44x44px)
- Kamera direkt açılmalı

## Bekleyen Görevler
- [ ] Render dashboard'dan `JWT_SECRET` env var ekle (güvenlik için kritik)
- [ ] Kullanılan Vercel token'ı vercel.com/account/tokens'dan iptal et

## Gelecek Geliştirmeler
- WhatsApp bildirimi (ihlal olunca)
- Aylık istatistik raporları
- Otomatik plaka tanıma iyileştirmesi
- PWA / offline çalışma

## Önemli Notlar
- Veri gizliliğine dikkat et (plaka ve telefonlar)
- `.claude/` dizini `.gitignore`'da — token içerdiği için git'e gönderilmez
- Günlük otomatik yedekleme yap
- Güvenlik görevlisine uygulama eğitimi ver
