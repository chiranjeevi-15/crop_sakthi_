const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../db/database');
const authMiddleware = require('../middleware/auth');
const { detectDisease, getAllDiseases, getDiseaseById } = require('../ml/diseaseModel');

const router = express.Router();

// Configure multer for image uploads
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `disease-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files (JPEG, PNG, WebP, GIF) are allowed.'));
  }
});

/**
 * POST /api/disease/detect
 * Upload a crop/leaf image and detect diseases
 */
router.post('/detect', authMiddleware, upload.single('image'), (req, res) => {
  try {
    const { cropName } = req.body;

    if (!cropName) {
      return res.status(400).json({
        success: false,
        message: 'Please specify the crop name for the uploaded image.'
      });
    }

    const imageInfo = req.file ? {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    } : {};

    // Run disease detection
    const diagnosis = detectDisease(cropName, imageInfo);

    // Save to database
    const db = getDb();
    db.prepare(`
      INSERT INTO disease_detections (user_id, image_filename, crop_name, diagnosis)
      VALUES (?, ?, ?, ?)
    `).run(
      req.user.id,
      req.file?.filename || null,
      cropName,
      JSON.stringify(diagnosis)
    );

    res.json(diagnosis);
  } catch (error) {
    console.error('Disease detection error:', error);
    res.status(500).json({ success: false, message: 'Failed to analyze image.' });
  }
});

/**
 * GET /api/disease/history
 * Get user's disease detection history
 */
router.get('/history', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const rows = db.prepare(`
      SELECT * FROM disease_detections 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `).all(req.user.id, limit, offset);

    const total = db.prepare(
      'SELECT COUNT(*) as count FROM disease_detections WHERE user_id = ?'
    ).get(req.user.id);

    const history = rows.map(row => ({
      id: row.id,
      cropName: row.crop_name,
      imageFilename: row.image_filename,
      diagnosis: JSON.parse(row.diagnosis),
      createdAt: row.created_at
    }));

    res.json({
      success: true,
      total: total.count,
      history
    });
  } catch (error) {
    console.error('Disease history error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch history.' });
  }
});

/**
 * GET /api/disease/list
 * Get all known diseases
 */
router.get('/list', (req, res) => {
  try {
    const diseaseList = getAllDiseases();
    res.json({ success: true, diseases: diseaseList });
  } catch (error) {
    console.error('Disease list error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch diseases.' });
  }
});

/**
 * GET /api/disease/:id
 * Get disease details by ID
 */
router.get('/:id', (req, res) => {
  try {
    const disease = getDiseaseById(req.params.id);
    if (!disease) {
      return res.status(404).json({ success: false, message: 'Disease not found.' });
    }
    res.json({ success: true, disease });
  } catch (error) {
    console.error('Disease detail error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch disease details.' });
  }
});

module.exports = router;
