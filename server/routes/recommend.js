const express = require('express');
const { getDb } = require('../db/database');
const authMiddleware = require('../middleware/auth');
const { recommendCrops, getAllCrops } = require('../ml/cropModel');

const router = express.Router();

/**
 * POST /api/recommend
 * Get crop recommendations based on soil & climate data
 */
router.post('/', authMiddleware, (req, res) => {
  try {
    const reqLocation = req.body.location || {};
    const state = req.body.state || reqLocation.state;
    const district = req.body.district || reqLocation.district;
    const latitude = req.body.latitude || reqLocation.latitude;
    const longitude = req.body.longitude || reqLocation.longitude;

    const {
      // Soil nutrients
      nitrogen, phosphorus, potassium, ph,
      // Climate
      temperature, humidity, rainfall,
      // Soil properties
      soilTexture, organicMatter, salinity
    } = req.body;

    // Validate required fields
    if (nitrogen == null || phosphorus == null || potassium == null || 
        ph == null || temperature == null || humidity == null || rainfall == null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required soil and climate parameters.'
      });
    }

    // Run the ML model
    const inputData = {
      N: parseFloat(nitrogen),
      P: parseFloat(phosphorus),
      K: parseFloat(potassium),
      ph: parseFloat(ph),
      temperature: parseFloat(temperature),
      humidity: parseFloat(humidity),
      rainfall: parseFloat(rainfall),
      soilTexture: soilTexture || null,
      organicMatter: organicMatter || 'medium',
      salinity: salinity || 'low'
    };

    const recommendations = recommendCrops(inputData);

    // Save to database
    const db = getDb();
    const result = db.prepare(`
      INSERT INTO recommendations 
      (user_id, location_state, location_district, latitude, longitude,
       nitrogen, phosphorus, potassium, ph, temperature, humidity, rainfall,
       soil_texture, organic_matter, salinity, results)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      state || null,
      district || null,
      latitude || null,
      longitude || null,
      inputData.N, inputData.P, inputData.K, inputData.ph,
      inputData.temperature, inputData.humidity, inputData.rainfall,
      soilTexture || null, organicMatter || null, salinity || null,
      JSON.stringify(recommendations)
    );

    res.json({
      success: true,
      message: `Analysis complete! Found ${recommendations.length} suitable crops.`,
      recommendationId: result.lastInsertRowid,
      input: inputData,
      location: { state, district, latitude, longitude },
      recommendations,
      analysis: {
        timestamp: new Date().toISOString(),
        modelVersion: 'CropAI-v3.2',
        factorsAnalyzed: [
          'Soil Nutrients (N, P, K)',
          'Soil pH Balance',
          'Temperature Profile',
          'Humidity Conditions',
          'Rainfall Pattern',
          'Soil Texture Compatibility',
          'Organic Matter Content',
          'Salinity Level',
          'Season Suitability'
        ],
        totalCropsEvaluated: 24
      }
    });
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate recommendations.' });
  }
});

/**
 * GET /api/recommend/history
 * Get user's past recommendations
 */
router.get('/history', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const rows = db.prepare(`
      SELECT * FROM recommendations 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `).all(req.user.id, limit, offset);

    const total = db.prepare(
      'SELECT COUNT(*) as count FROM recommendations WHERE user_id = ?'
    ).get(req.user.id);

    const history = rows.map(row => ({
      id: row.id,
      location: {
        state: row.location_state,
        district: row.location_district,
        latitude: row.latitude,
        longitude: row.longitude
      },
      input: {
        nitrogen: row.nitrogen,
        phosphorus: row.phosphorus,
        potassium: row.potassium,
        ph: row.ph,
        temperature: row.temperature,
        humidity: row.humidity,
        rainfall: row.rainfall,
        soilTexture: row.soil_texture,
        organicMatter: row.organic_matter,
        salinity: row.salinity
      },
      results: JSON.parse(row.results),
      createdAt: row.created_at
    }));

    res.json({
      success: true,
      total: total.count,
      history
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch history.' });
  }
});

/**
 * GET /api/recommend/crops
 * Get all available crops with ideal conditions
 */
router.get('/crops', (req, res) => {
  try {
    const crops = getAllCrops();
    res.json({ success: true, crops });
  } catch (error) {
    console.error('Crops error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch crops.' });
  }
});

module.exports = router;
