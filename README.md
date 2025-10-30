# QuaH₂O: Smart Water, Safe Future 🌊

A next-generation IoT and AI-based water quality monitoring platform that integrates seamlessly with Raspberry Pi sensors to provide real-time water quality analysis and predictions.

## 🚀 Features

### Core Monitoring
- **Real-time Dashboard** - Live readings with color-coded safety indicators
- **Multi-parameter Analysis** - pH, TDS, Turbidity, and ORP monitoring
- **Historical Data** - Interactive charts showing water quality trends
- **AI Predictions** - Machine learning-powered future quality forecasting

### Smart Analytics
- **Potability Analyzer** - Intelligent water safety classification
- **Trend Analysis** - Long-term water quality pattern recognition
- **Alert System** - Real-time notifications for unsafe conditions
- **Confidence Scoring** - AI-based prediction reliability metrics

### User Experience
- **Responsive Design** - Mobile-friendly interface with Tailwind CSS
- **Real-time Updates** - WebSocket-powered live data streaming
- **Report Generation** - Automated PDF and Excel report creation
- **Multi-device Support** - Manage multiple sensor locations

### Technical Excellence
- **Secure Authentication** - JWT-based user management
- **Scalable Backend** - Node.js with MongoDB/Firebase storage
- **MQTT Integration** - Efficient IoT data transmission
- **Offline Caching** - Continued operation during connectivity issues

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Raspberry Pi  │───▶│   MQTT Broker    │───▶│   Backend API   │
│   Sensor Kit    │    │   (Real-time)    │    │   (Node.js)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React Web     │◀───│   WebSocket      │◀───│   MongoDB       │
│   Dashboard     │    │   (Live Updates) │    │   (Data Store)  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🛠️ Installation

### Prerequisites
- Node.js 16+ and npm
- MongoDB (local or cloud)
- MQTT Broker (Mosquitto recommended)
- Python 3.7+ (for Raspberry Pi)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Raspberry Pi Setup
```bash
cd raspberry-pi
pip3 install paho-mqtt
python3 sensor_reader.py
```

## 📊 Water Quality Parameters

| Parameter | Safe Range | Warning Range | Danger Range |
|-----------|------------|---------------|--------------|
| pH Level  | 6.5 - 8.5  | 6.0 - 9.0     | < 6.0, > 9.0 |
| TDS       | 0 - 300 ppm| 300 - 500 ppm| > 500 ppm    |
| Turbidity | 0 - 0.5 NTU| 0.5 - 1 NTU   | > 1 NTU      |
| ORP       | 200-800 mV | 150-850 mV    | < 150, > 850 |

## 🤖 AI Prediction Engine

The AI module analyzes:
- **Historical Trends** - Pattern recognition in water quality data
- **Seasonal Factors** - Time-based quality variations
- **Parameter Correlations** - Multi-factor analysis
- **Confidence Scoring** - Prediction reliability assessment

## 📱 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Sensor Data
- `GET /api/sensors/latest/:deviceId` - Latest readings
- `GET /api/sensors/history/:deviceId` - Historical data
- `GET /api/sensors/stats/:deviceId` - Statistics
- `GET /api/sensors/chart-data/:deviceId` - Chart data

### Reports
- `GET /api/reports/generate/:deviceId` - Generate reports
- `GET /api/reports/download/:reportId` - Download reports

## 🔧 Configuration

### Environment Variables
```env
# Server
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quah2o
JWT_SECRET=your-secret-key

# MQTT
MQTT_BROKER_URL=mqtt://localhost:1883
MQTT_USERNAME=username
MQTT_PASSWORD=password

# Email Notifications
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Raspberry Pi Configuration
```python
# Update in sensor_reader.py
DEVICE_ID = "RPI001"
USER_ID = "your-user-id"
MQTT_BROKER = "your-mqtt-broker"
READING_INTERVAL = 30  # seconds
```

## 🌍 Use Cases

### Individual Users
- Home water quality monitoring
- Well water safety assessment
- Pool/spa water management
- Aquarium water monitoring

### Organizations
- Municipal water systems
- Industrial water treatment
- Agricultural irrigation monitoring
- Environmental compliance

### Government Initiatives
- **Jal Jeevan Mission** support
- **Smart City** integration
- Public health monitoring
- Environmental protection

## 🚀 Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Cloud Deployment
- **Backend**: Deploy to AWS, Google Cloud, or Azure
- **Database**: MongoDB Atlas or Firebase
- **MQTT**: AWS IoT Core or Google Cloud IoT
- **Frontend**: Netlify, Vercel, or AWS S3

## 🔮 Future Enhancements

- **Mobile App** - React Native companion app
- **Advanced ML** - TensorFlow.js integration
- **Blockchain** - Immutable water quality records
- **Community Features** - Public water quality mapping
- **Integration APIs** - Third-party system connectivity

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Jal Jeevan Mission** - Inspiration for water safety initiatives
- **Smart Cities Mission** - Urban water management goals
- **Open Source Community** - Amazing tools and libraries
- **Environmental Scientists** - Water quality standards and research

---

**QuaH₂O** - Empowering communities with smart water monitoring for a safer, healthier future. 🌊✨