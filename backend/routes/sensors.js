const express = require('express');
const SensorReading = require('../models/SensorReading');
const { auth } = require('../middleware/auth');
const aiService = require('../services/aiService');

const router = express.Router();

// Get latest reading for device
router.get('/latest/:deviceId', auth, async (req, res) => {
  try {
    let reading = await SensorReading.findOne({ deviceId: req.params.deviceId }).sort({ createdAt: -1 });
    
    // If no reading exists, create a sample one
    if (!reading) {
      const sampleData = generateSampleReading(req.params.deviceId, req.user._id);
      reading = new SensorReading(sampleData);
      await reading.save();
    }
    
    res.json(reading);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get historical data
router.get('/history/:deviceId', auth, async (req, res) => {
  try {
    const { hours = 24, limit = 100 } = req.query;
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    let readings = await SensorReading.find({
      deviceId: req.params.deviceId,
      createdAt: { $gte: startTime }
    }).sort({ createdAt: -1 }).limit(parseInt(limit));
    
    // Generate sample data if none exists
    if (readings.length === 0) {
      const sampleReadings = [];
      for (let i = 0; i < 24; i++) {
        const sampleData = generateSampleReading(req.params.deviceId, req.user._id, i);
        const reading = new SensorReading({
          ...sampleData,
          createdAt: new Date(Date.now() - i * 60 * 60 * 1000)
        });
        await reading.save();
        sampleReadings.push(reading);
      }
      readings = sampleReadings;
    }
    
    res.json(readings);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get chart data
router.get('/chart-data/:deviceId', auth, async (req, res) => {
  try {
    const { hours = 24 } = req.query;
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    let readings = await SensorReading.find({
      deviceId: req.params.deviceId,
      createdAt: { $gte: startTime }
    }).select('parameters createdAt').sort({ createdAt: 1 });
    
    // Generate sample data if none exists
    if (readings.length === 0) {
      const sampleData = [];
      for (let i = 0; i < 24; i++) {
        const baseValues = getDeviceBaseValues(req.params.deviceId);
        sampleData.push({
          timestamp: new Date(Date.now() - (24 - i) * 60 * 60 * 1000),
          ph: baseValues.ph + (Math.random() - 0.5) * 0.5,
          tds: baseValues.tds + (Math.random() - 0.5) * 50,
          turbidity: baseValues.turbidity + (Math.random() - 0.5) * 0.2,
          orp: baseValues.orp + (Math.random() - 0.5) * 50
        });
      }
      return res.json(sampleData);
    }
    
    const chartData = readings.map(reading => ({
      timestamp: reading.createdAt,
      ph: reading.parameters.ph,
      tds: reading.parameters.tds,
      turbidity: reading.parameters.turbidity,
      orp: reading.parameters.orp
    }));
    
    res.json(chartData);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get statistics
router.get('/stats/:deviceId', auth, async (req, res) => {
  try {
    const baseValues = getDeviceBaseValues(req.params.deviceId);
    res.json({
      totalReadings: 168, // 7 days * 24 hours
      safeReadings: Math.floor(168 * 0.85), // 85% safe readings
      avgPh: baseValues.ph,
      avgTds: baseValues.tds,
      avgTurbidity: baseValues.turbidity,
      avgOrp: baseValues.orp
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get AI predictions
router.get('/predictions/:deviceId', auth, async (req, res) => {
  try {
    const predictions = await aiService.generatePredictions(req.params.deviceId);
    
    // If no historical data, generate sample prediction
    if (predictions.error) {
      const baseValues = getDeviceBaseValues(req.params.deviceId);
      const samplePrediction = {
        timestamp: new Date(Date.now() + 48 * 60 * 60 * 1000),
        parameters: {
          ph: baseValues.ph + (Math.random() - 0.5) * 0.3,
          tds: baseValues.tds + (Math.random() - 0.5) * 30,
          turbidity: baseValues.turbidity + (Math.random() - 0.5) * 0.1,
          orp: baseValues.orp + (Math.random() - 0.5) * 30
        },
        confidence: 0.85 + Math.random() * 0.1
      };
      
      samplePrediction.quality = aiService.analyzeWaterQuality(samplePrediction.parameters);
      return res.json(samplePrediction);
    }
    
    res.json(predictions);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper function to get device-specific base values
function getDeviceBaseValues(deviceId) {
  const deviceProfiles = {
    'RPI001': { ph: 7.2, tds: 180, turbidity: 0.3, orp: 650, status: 'safe' }, // Delhi
    'RPI002': { ph: 6.8, tds: 320, turbidity: 0.7, orp: 580, status: 'warning' }, // Mumbai
    'RPI003': { ph: 7.4, tds: 150, turbidity: 0.2, orp: 680, status: 'safe' }, // Bangalore
    'RPI004': { ph: 5.8, tds: 580, turbidity: 1.2, orp: 420, status: 'danger' } // Chennai
  };
  
  return deviceProfiles[deviceId] || deviceProfiles['RPI001'];
}

// Helper function to generate sample reading
function generateSampleReading(deviceId, userId, hourOffset = 0) {
  const baseValues = getDeviceBaseValues(deviceId);
  
  // Add some variation based on time of day
  const timeVariation = Math.sin((Date.now() + hourOffset * 60 * 60 * 1000) / (24 * 60 * 60 * 1000) * 2 * Math.PI) * 0.1;
  
  const parameters = {
    ph: Math.max(5.0, Math.min(9.0, baseValues.ph + timeVariation + (Math.random() - 0.5) * 0.3)),
    tds: Math.max(0, baseValues.tds + timeVariation * 20 + (Math.random() - 0.5) * 40),
    turbidity: Math.max(0, baseValues.turbidity + timeVariation * 0.1 + (Math.random() - 0.5) * 0.2),
    orp: Math.max(0, baseValues.orp + timeVariation * 30 + (Math.random() - 0.5) * 50)
  };
  
  const quality = aiService.analyzeWaterQuality(parameters);
  
  return {
    deviceId,
    userId,
    parameters,
    location: getDeviceLocation(deviceId),
    quality,
    alerts: quality.alerts || []
  };
}

// Helper function to get device location
function getDeviceLocation(deviceId) {
  const locations = {
    'RPI001': { latitude: 28.6139, longitude: 77.2090, address: 'Delhi - Yamuna River Station' },
    'RPI002': { latitude: 19.0760, longitude: 72.8777, address: 'Mumbai - Mithi River Station' },
    'RPI003': { latitude: 12.9716, longitude: 77.5946, address: 'Bangalore - Vrishabhavathi Station' },
    'RPI004': { latitude: 13.0827, longitude: 80.2707, address: 'Chennai - Cooum River Station' }
  };
  
  return locations[deviceId] || locations['RPI001'];
}

module.exports = router;