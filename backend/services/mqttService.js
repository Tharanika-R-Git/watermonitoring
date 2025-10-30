const mqtt = require('mqtt');
const SensorReading = require('../models/SensorReading');
const aiService = require('./aiService');
const notificationService = require('./notificationService');

class MQTTService {
  constructor() {
    this.client = null;
    this.io = null;
  }

  initialize(io) {
    this.io = io;
    
    const options = {
      clientId: process.env.MQTT_CLIENT_ID || 'quah2o-backend',
      username: process.env.MQTT_USERNAME,
      password: process.env.MQTT_PASSWORD,
      reconnectPeriod: 5000
    };

    this.client = mqtt.connect(process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883', options);

    this.client.on('connect', () => {
      console.log('🔗 MQTT connected');
      this.client.subscribe('quah2o/+/data', (err) => {
        if (err) console.error('MQTT subscription error:', err);
        else console.log('📡 Subscribed to sensor data');
      });
    });

    this.client.on('message', async (topic, message) => {
      try {
        const data = JSON.parse(message.toString());
        await this.processSensorData(topic, data);
      } catch (error) {
        console.error('Error processing MQTT message:', error);
      }
    });

    this.client.on('error', (error) => {
      console.error('MQTT error:', error);
    });
  }

  async processSensorData(topic, data) {
    const deviceId = topic.split('/')[1];
    
    // Analyze water quality
    const quality = aiService.analyzeWaterQuality(data.parameters);
    
    // Create sensor reading
    const reading = new SensorReading({
      deviceId,
      userId: data.userId,
      parameters: data.parameters,
      location: data.location,
      quality,
      alerts: quality.alerts || []
    });

    await reading.save();

    // Emit real-time update
    if (this.io) {
      this.io.emit('sensorUpdate', {
        deviceId,
        reading: reading.toObject()
      });
    }

    // Send alerts if needed
    if (quality.status !== 'safe') {
      await notificationService.sendAlert(reading);
    }

    console.log(`💧 Processed reading for device ${deviceId}: ${quality.status}`);
  }

  publish(topic, message) {
    if (this.client && this.client.connected) {
      this.client.publish(topic, JSON.stringify(message));
    }
  }
}

module.exports = new MQTTService();