const express = require('express');
const SensorReading = require('../models/SensorReading');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate report data
router.get('/generate/:deviceId', auth, async (req, res) => {
  try {
    const { startDate, endDate, format = 'json' } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const readings = await SensorReading.find({
      deviceId: req.params.deviceId,
      createdAt: { $gte: start, $lte: end }
    }).sort({ createdAt: -1 });
    
    const summary = {
      deviceId: req.params.deviceId,
      period: { start, end },
      totalReadings: readings.length,
      safeReadings: readings.filter(r => r.quality.status === 'safe').length,
      warningReadings: readings.filter(r => r.quality.status === 'warning').length,
      dangerReadings: readings.filter(r => r.quality.status === 'danger').length,
      averages: {
        ph: readings.reduce((sum, r) => sum + r.parameters.ph, 0) / readings.length || 0,
        tds: readings.reduce((sum, r) => sum + r.parameters.tds, 0) / readings.length || 0,
        turbidity: readings.reduce((sum, r) => sum + r.parameters.turbidity, 0) / readings.length || 0,
        orp: readings.reduce((sum, r) => sum + r.parameters.orp, 0) / readings.length || 0
      }
    };
    
    res.json({
      summary,
      readings: format === 'detailed' ? readings : readings.slice(0, 50)
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;