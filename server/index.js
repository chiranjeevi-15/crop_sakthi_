require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { getDb, closeDb } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:8080', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Initialize Database ─────────────────────────────────────
getDb();
console.log('📦 Database initialized');

// ─── API Routes ──────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const recommendRoutes = require('./routes/recommend');
const diseaseRoutes = require('./routes/disease');

app.use('/api/auth', authRoutes);
app.use('/api/recommend', recommendRoutes);
app.use('/api/disease', diseaseRoutes);

// ─── Locations API ───────────────────────────────────────────
const locations = require('./data/locations.json');

app.get('/api/locations/states', (req, res) => {
  const states = locations.states.map(s => s.name).sort();
  res.json({ success: true, states });
});

app.get('/api/locations/districts/:state', (req, res) => {
  const state = locations.states.find(
    s => s.name.toLowerCase() === req.params.state.toLowerCase()
  );
  if (!state) {
    return res.status(404).json({ success: false, message: 'State not found.' });
  }
  res.json({ success: true, districts: state.districts.sort() });
});

// ─── Health Check ────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'running',
    name: 'CropAI Recommendation System',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// ─── Serve Frontend Client ───────────────────────────────────
const clientBuildPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

// ─── Error Handler ───────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size is 10MB.'
    });
  }
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error.'
  });
});

// ─── Start Server ────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🌾 ═══════════════════════════════════════════════');
  console.log('🌾  Sakthi — Crop Recommendation System');
  console.log(`🌾  Server running on http://localhost:${PORT}`);
  console.log('🌾  API endpoints:');
  console.log('🌾    POST /api/auth/send-otp');
  console.log('🌾    POST /api/auth/verify-otp');
  console.log('🌾    GET  /api/auth/profile');
  console.log('🌾    POST /api/recommend');
  console.log('🌾    GET  /api/recommend/history');
  console.log('🌾    GET  /api/recommend/crops');
  console.log('🌾    POST /api/disease/detect');
  console.log('🌾    GET  /api/disease/history');
  console.log('🌾    GET  /api/locations/states');
  console.log('🌾 ═══════════════════════════════════════════════');
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  closeDb();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDb();
  process.exit(0);
});
