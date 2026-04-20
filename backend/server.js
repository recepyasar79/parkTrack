const express = require('express');
const cors = require('cors');
const path = require('path');
const { authMiddleware } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
    'http://localhost:5173',
    'https://frontend-smoky-pi-37.vercel.app',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        cb(new Error('CORS policy violation'));
    }
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Auth (korumasız)
app.use('/api/auth', require('./routes/auth'));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Korumalı route'lar
app.use('/api/daireler', authMiddleware, require('./routes/daireler'));
app.use('/api/kontroller', authMiddleware, require('./routes/kontroller'));
app.use('/api/raporlar', authMiddleware, require('./routes/raporlar'));

app.listen(PORT, () => {
    console.log(`ParkTrack backend http://localhost:${PORT} adresinde çalışıyor`);
});
