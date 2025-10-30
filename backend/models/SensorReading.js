const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parameters: {
    ph: { type: Number, required: true, min: 0, max: 14 },
    tds: { type: Number, required: true, min: 0 }, // Total Dissolved Solids (ppm)
    turbidity: { type: Number, required: true, min: 0 }, // NTU
    orp: { type: Number, required: true } // Oxidation Reduction Potential (mV)
  },
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  quality: {
    status: { type: String, enum: ['safe', 'warning', 'danger'], required: true },
    potable: { type: Boolean, required: true },
    confidence: { type: Number, min: 0, max: 1 } // AI confidence score
  },
  alerts: [{
    parameter: String,
    message: String,
    severity: { type: String, enum: ['low', 'medium', 'high'] }
  }]
}, { timestamps: true });

// Indexes for performance
sensorReadingSchema.index({ deviceId: 1, createdAt: -1 });
sensorReadingSchema.index({ userId: 1, createdAt: -1 });

// Static method to get latest reading
sensorReadingSchema.statics.getLatest = function(deviceId) {
  return this.findOne({ deviceId }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('SensorReading', sensorReadingSchema);