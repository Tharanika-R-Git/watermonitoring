const SensorReading = require('../models/SensorReading');

class AIService {
  // Water quality analysis based on WHO standards
  analyzeWaterQuality(parameters) {
    const { ph, tds, turbidity, orp } = parameters;
    const alerts = [];
    let status = 'safe';
    let potable = true;
    let confidence = 0.95;

    // pH Analysis (6.5-8.5 safe, 6.0-9.0 warning)
    if (ph < 6.0 || ph > 9.0) {
      status = 'danger';
      potable = false;
      alerts.push({
        parameter: 'pH',
        message: `pH level ${ph} is outside safe range (6.0-9.0)`,
        severity: 'high'
      });
    } else if (ph < 6.5 || ph > 8.5) {
      if (status === 'safe') status = 'warning';
      alerts.push({
        parameter: 'pH',
        message: `pH level ${ph} is outside optimal range (6.5-8.5)`,
        severity: 'medium'
      });
    }

    // TDS Analysis (0-300 safe, 300-500 warning, >500 danger)
    if (tds > 500) {
      status = 'danger';
      potable = false;
      alerts.push({
        parameter: 'TDS',
        message: `TDS level ${tds} ppm exceeds safe limit (500 ppm)`,
        severity: 'high'
      });
    } else if (tds > 300) {
      if (status === 'safe') status = 'warning';
      alerts.push({
        parameter: 'TDS',
        message: `TDS level ${tds} ppm is elevated (optimal: <300 ppm)`,
        severity: 'medium'
      });
    }

    // Turbidity Analysis (0-0.5 safe, 0.5-1 warning, >1 danger)
    if (turbidity > 1.0) {
      status = 'danger';
      potable = false;
      alerts.push({
        parameter: 'Turbidity',
        message: `Turbidity ${turbidity} NTU exceeds safe limit (1.0 NTU)`,
        severity: 'high'
      });
    } else if (turbidity > 0.5) {
      if (status === 'safe') status = 'warning';
      alerts.push({
        parameter: 'Turbidity',
        message: `Turbidity ${turbidity} NTU is elevated (optimal: <0.5 NTU)`,
        severity: 'medium'
      });
    }

    // ORP Analysis (200-800 safe, 150-850 warning)
    if (orp < 150 || orp > 850) {
      status = 'danger';
      potable = false;
      alerts.push({
        parameter: 'ORP',
        message: `ORP ${orp} mV is outside safe range (150-850 mV)`,
        severity: 'high'
      });
    } else if (orp < 200 || orp > 800) {
      if (status === 'safe') status = 'warning';
      alerts.push({
        parameter: 'ORP',
        message: `ORP ${orp} mV is outside optimal range (200-800 mV)`,
        severity: 'medium'
      });
    }

    // Adjust confidence based on number of alerts
    confidence = Math.max(0.7, confidence - (alerts.length * 0.1));

    return { status, potable, confidence, alerts };
  }

  // Generate predictions based on historical data
  async generatePredictions(deviceId, hours = 24) {
    try {
      const readings = await SensorReading.find({ deviceId })
        .sort({ createdAt: -1 })
        .limit(100);

      if (readings.length < 10) {
        return { error: 'Insufficient data for predictions' };
      }

      // Simple trend analysis
      const recent = readings.slice(0, 10);
      const older = readings.slice(10, 20);

      const trends = {
        ph: this.calculateTrend(recent, older, 'ph'),
        tds: this.calculateTrend(recent, older, 'tds'),
        turbidity: this.calculateTrend(recent, older, 'turbidity'),
        orp: this.calculateTrend(recent, older, 'orp')
      };

      // Predict next values
      const latest = readings[0].parameters;
      const predictions = {
        timestamp: new Date(Date.now() + hours * 60 * 60 * 1000),
        parameters: {
          ph: Math.max(0, Math.min(14, latest.ph + trends.ph * hours)),
          tds: Math.max(0, latest.tds + trends.tds * hours),
          turbidity: Math.max(0, latest.turbidity + trends.turbidity * hours),
          orp: latest.orp + trends.orp * hours
        },
        confidence: 0.75
      };

      predictions.quality = this.analyzeWaterQuality(predictions.parameters);

      return predictions;
    } catch (error) {
      console.error('Prediction error:', error);
      return { error: 'Failed to generate predictions' };
    }
  }

  calculateTrend(recent, older, parameter) {
    const recentAvg = recent.reduce((sum, r) => sum + r.parameters[parameter], 0) / recent.length;
    const olderAvg = older.reduce((sum, r) => sum + r.parameters[parameter], 0) / older.length;
    return (recentAvg - olderAvg) / 10; // Trend per hour
  }
}

module.exports = new AIService();