const nodemailer = require('nodemailer');
const User = require('../models/User');

class NotificationService {
  constructor() {
    this.transporter = null;
    this.initializeEmailTransporter();
  }

  initializeEmailTransporter() {
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER) {
      this.transporter = nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT || 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      console.log('📧 Email service initialized');
    }
  }

  async sendAlert(reading) {
    try {
      const user = await User.findById(reading.userId);
      if (!user || !user.notifications.email) return;

      const subject = `🚨 Water Quality Alert - ${reading.deviceId}`;
      const alertMessages = reading.alerts.map(alert => 
        `• ${alert.parameter}: ${alert.message}`
      ).join('\n');

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">Water Quality Alert</h2>
          <p><strong>Device:</strong> ${reading.deviceId}</p>
          <p><strong>Status:</strong> <span style="color: ${this.getStatusColor(reading.quality.status)}; font-weight: bold;">${reading.quality.status.toUpperCase()}</span></p>
          <p><strong>Time:</strong> ${reading.createdAt.toLocaleString()}</p>
          
          <h3>Current Readings:</h3>
          <ul>
            <li>pH: ${reading.parameters.ph}</li>
            <li>TDS: ${reading.parameters.tds} ppm</li>
            <li>Turbidity: ${reading.parameters.turbidity} NTU</li>
            <li>ORP: ${reading.parameters.orp} mV</li>
          </ul>
          
          <h3>Alerts:</h3>
          <div style="background: #fef2f2; padding: 15px; border-left: 4px solid #dc2626;">
            ${alertMessages.replace(/\n/g, '<br>')}
          </div>
          
          <p style="margin-top: 20px; color: #666;">
            Please check your water quality dashboard for more details and take appropriate action.
          </p>
        </div>
      `;

      if (this.transporter) {
        await this.transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.email,
          subject,
          html
        });
        console.log(`📧 Alert sent to ${user.email} for device ${reading.deviceId}`);
      }
    } catch (error) {
      console.error('Failed to send alert:', error);
    }
  }

  getStatusColor(status) {
    switch (status) {
      case 'safe': return '#16a34a';
      case 'warning': return '#ca8a04';
      case 'danger': return '#dc2626';
      default: return '#666';
    }
  }

  async sendWelcomeEmail(user) {
    if (!this.transporter) return;

    try {
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0ea5e9;">Welcome to QuaH₂O! 🌊</h2>
          <p>Hi ${user.name},</p>
          <p>Welcome to QuaH₂O - your smart water quality monitoring platform!</p>
          
          <h3>Getting Started:</h3>
          <ol>
            <li>Set up your Raspberry Pi sensor kit</li>
            <li>Configure your device in the dashboard</li>
            <li>Start monitoring your water quality in real-time</li>
          </ol>
          
          <p>If you need help, check our documentation or contact support.</p>
          <p>Stay safe, stay hydrated! 💧</p>
        </div>
      `;

      await this.transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: 'Welcome to QuaH₂O - Smart Water Monitoring',
        html
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }
  }
}

module.exports = new NotificationService();