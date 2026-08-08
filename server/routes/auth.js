const express = require('express');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'crop-recommendation-secret-key-2024';

/**
 * POST /api/auth/send-otp
 * Generate and store OTP for a mobile number
 */
router.post('/send-otp', (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit mobile number.'
      });
    }

    const db = getDb();

    // Generate a 6-digit OTP (in production, use a real SMS gateway)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 minutes

    // Store OTP
    db.prepare(`
      INSERT INTO otp_store (mobile, otp, expires_at) VALUES (?, ?, ?)
    `).run(mobile, otp, expiresAt);

    console.log(`📱 OTP for ${mobile}: ${otp} (demo mode — any 6-digit code works)`);

    res.json({
      success: true,
      message: 'OTP sent successfully to your mobile number.',
      // In demo mode, include the OTP in response
      demo_otp: otp,
      hint: 'Demo mode: Any 6-digit code will work for verification.'
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP.' });
  }
});

/**
 * POST /api/auth/verify-otp
 * Verify OTP and return JWT token
 */
router.post('/verify-otp', (req, res) => {
  try {
    const { mobile, otp, name } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit mobile number.'
      });
    }

    if (!otp || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 6-digit OTP.'
      });
    }

    const db = getDb();

    // In demo mode, accept any 6-digit OTP
    // In production, verify against stored OTP:
    // const storedOtp = db.prepare(
    //   'SELECT * FROM otp_store WHERE mobile = ? AND otp = ? AND verified = 0 AND expires_at > datetime("now") ORDER BY created_at DESC LIMIT 1'
    // ).get(mobile, otp);

    // Create or get user
    let user = db.prepare('SELECT * FROM users WHERE mobile = ?').get(mobile);
    
    if (!user) {
      db.prepare('INSERT INTO users (mobile, name) VALUES (?, ?)').run(mobile, name || 'Farmer');
      user = db.prepare('SELECT * FROM users WHERE mobile = ?').get(mobile);
    } else if (name) {
      db.prepare('UPDATE users SET name = ?, last_login = CURRENT_TIMESTAMP WHERE id = ?').run(name, user.id);
      user.name = name;
    } else {
      db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
    }

    // Mark OTP as verified
    db.prepare('UPDATE otp_store SET verified = 1 WHERE mobile = ?').run(mobile);

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, mobile: user.mobile, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        mobile: user.mobile,
        name: user.name || 'Farmer',
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
});

/**
 * GET /api/auth/profile
 * Get authenticated user's profile
 */
router.get('/profile', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Get stats
    const recCount = db.prepare('SELECT COUNT(*) as count FROM recommendations WHERE user_id = ?').get(user.id);
    const diseaseCount = db.prepare('SELECT COUNT(*) as count FROM disease_detections WHERE user_id = ?').get(user.id);

    res.json({
      success: true,
      user: {
        id: user.id,
        mobile: user.mobile,
        name: user.name,
        createdAt: user.created_at,
        lastLogin: user.last_login
      },
      stats: {
        totalRecommendations: recCount.count,
        totalDiseaseDetections: diseaseCount.count
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
});

/**
 * PUT /api/auth/profile
 * Update user profile
 */
router.put('/profile', authMiddleware, (req, res) => {
  try {
    const { name } = req.body;
    const db = getDb();
    
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, req.user.id);
    
    res.json({
      success: true,
      message: 'Profile updated successfully.'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

module.exports = router;
