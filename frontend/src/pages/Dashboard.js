import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import WaterQualityCard from '../components/WaterQualityCard';
import ChartComponent from '../components/ChartComponent';
import PredictionPanel from '../components/PredictionPanel';
import MapView from '../components/MapView';
import StatsVisualization from '../components/StatsVisualization';
import { Droplets, LogOut, Download, Map, BarChart3, Bell, Users, Activity, TrendingUp } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [deviceId, setDeviceId] = useState('RPI001');
  const [latestReading, setLatestReading] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [predictions, setPredictions] = useState(null);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [deviceId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchLatestReading(),
        fetchChartData(),
        fetchStats(),
        fetchPredictions()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLatestReading = async () => {
    try {
      const response = await api.get(`/api/sensors/latest/${deviceId}`);
      setLatestReading(response.data);
    } catch (error) {
      console.error('Error fetching latest reading:', error);
    }
  };

  const fetchChartData = async () => {
    try {
      const response = await api.get(`/api/sensors/chart-data/${deviceId}?hours=24`);
      setChartData(response.data);
    } catch (error) {
      console.error('Error fetching chart data:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get(`/api/sensors/stats/${deviceId}?days=7`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchPredictions = async () => {
    try {
      const response = await api.get(`/api/sensors/predictions/${deviceId}`);
      setPredictions(response.data);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const downloadReport = async () => {
    try {
      const response = await api.get(`/api/reports/generate/${deviceId}?format=detailed`);
      const csvContent = generateCSV(response.data.readings);
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `QuaH2O-Report-${deviceId}-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  const generateCSV = (readings) => {
    const headers = ['Timestamp', 'pH', 'TDS (ppm)', 'Turbidity (NTU)', 'ORP (mV)', 'Status', 'Potable'];
    const rows = readings.map(reading => [
      new Date(reading.createdAt).toLocaleString(),
      reading.parameters.ph,
      reading.parameters.tds,
      reading.parameters.turbidity,
      reading.parameters.orp,
      reading.quality.status,
      reading.quality.potable ? 'Yes' : 'No'
    ]);
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200';
      case 'warning': return 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border-yellow-200';
      case 'danger': return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-200';
      default: return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border-gray-200';
    }
  };

  const tabs = [
    { id: 'overview', name: 'Live Dashboard', icon: Activity },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp },
    { id: 'map', name: 'Map View', icon: Map },
    { id: 'community', name: 'Community', icon: Users }
  ];

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="water-animation rounded-full h-20 w-20 mx-auto mb-6 flex items-center justify-center">
            <Droplets className="h-10 w-10 text-white floating" />
          </div>
          <div className="glass-effect rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-2">QuaH₂O Loading...</h3>
            <p className="text-white/80">Initializing Smart Water Monitoring</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="glass-effect border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="water-animation rounded-lg p-2 mr-3">
                <Droplets className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">QuaH₂O</h1>
                <p className="text-xs text-white/70">Smart Water Monitoring Platform</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`px-4 py-2 rounded-full text-xs font-medium glass-effect ${latestReading ? getStatusColor(latestReading.quality.status) : 'bg-gray-100'}`}>
                {latestReading ? `${latestReading.quality.status.toUpperCase()} WATER` : 'NO DATA'}
              </div>
              <span className="text-sm text-white/90">Welcome, {user?.name}</span>
              <button onClick={downloadReport} className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-all" title="Download Report">
                <Download className="h-5 w-5" />
              </button>
              <button onClick={logout} className="p-2 text-white/80 hover:text-red-300 hover:bg-white/10 rounded-lg transition-all" title="Logout">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="glass-effect border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-4 py-4 text-sm font-medium border-b-2 transition-all ${
                    activeTab === tab.id
                      ? 'border-white text-white bg-white/10'
                      : 'border-transparent text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Device Selector */}
            <div className="flex items-center justify-between">
              <div className="glass-effect rounded-lg p-4">
                <label className="block text-sm font-medium text-white/90 mb-2">Monitoring Station</label>
                <select
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  className="bg-white/20 text-white border border-white/30 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <option value="RPI001" className="text-gray-900">Delhi - Yamuna River Station</option>
                  <option value="RPI002" className="text-gray-900">Mumbai - Mithi River Station</option>
                  <option value="RPI003" className="text-gray-900">Bangalore - Vrishabhavathi Station</option>
                  <option value="RPI004" className="text-gray-900">Chennai - Cooum River Station</option>
                </select>
              </div>
              <div className="glass-effect rounded-lg p-4 text-right">
                <p className="text-sm text-white/70">Last Updated</p>
                <p className="text-sm font-medium text-white">{latestReading ? new Date(latestReading.createdAt).toLocaleString() : 'No data'}</p>
              </div>
            </div>

            {/* Real-time Water Quality Cards */}
            {latestReading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <WaterQualityCard
                  title="pH Level"
                  value={latestReading.parameters.ph}
                  unit=""
                  status={latestReading.quality.status}
                  range="6.5 - 8.5 (Safe)"
                />
                <WaterQualityCard
                  title="TDS"
                  value={latestReading.parameters.tds}
                  unit="ppm"
                  status={latestReading.quality.status}
                  range="0 - 300 (Safe)"
                />
                <WaterQualityCard
                  title="Turbidity"
                  value={latestReading.parameters.turbidity}
                  unit="NTU"
                  status={latestReading.quality.status}
                  range="0 - 0.5 (Safe)"
                />
                <WaterQualityCard
                  title="ORP"
                  value={latestReading.parameters.orp}
                  unit="mV"
                  status={latestReading.quality.status}
                  range="200 - 800 (Safe)"
                />
              </div>
            )}

            {/* AI Prediction Zone */}
            {predictions && (
              <PredictionPanel predictions={predictions} />
            )}

            {/* Charts and Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartComponent
                title="24-Hour Water Quality Trends"
                data={chartData}
                type="line"
              />
              <StatsVisualization stats={stats} />
            </div>

            {/* Current Status Panel */}
            {latestReading && (
              <div className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Activity className="h-5 w-5 mr-2 text-blue-600" />
                  Current Water Status
                </h3>
                <div className={`p-6 rounded-xl border-2 ${getStatusColor(latestReading.quality.status)}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-2xl capitalize mb-2">
                        {latestReading.quality.status} Water Quality
                      </h4>
                      <p className="text-sm mb-1">
                        <strong>Potability:</strong> {latestReading.quality.potable ? 'Safe to Drink ✓' : 'Not Safe for Consumption ✗'}
                      </p>
                      <p className="text-sm mb-1">
                        <strong>AI Confidence:</strong> {(latestReading.quality.confidence * 100).toFixed(0)}%
                      </p>
                      <p className="text-xs opacity-75">
                        Compliant with Jal Jeevan Mission Standards
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="w-20 h-20 rounded-full bg-white/50 flex items-center justify-center mb-2 floating">
                        <Droplets className={`h-10 w-10 ${latestReading.quality.status === 'safe' ? 'text-green-600' : latestReading.quality.status === 'warning' ? 'text-yellow-600' : 'text-red-600'}`} />
                      </div>
                      <p className="text-xs font-medium">Live Status</p>
                    </div>
                  </div>
                  
                  {latestReading.alerts && latestReading.alerts.length > 0 && (
                    <div className="mt-4 p-4 bg-white/30 rounded-lg">
                      <h5 className="font-medium mb-2 flex items-center">
                        <Bell className="h-4 w-4 mr-1" />
                        Active Alerts
                      </h5>
                      <ul className="space-y-1">
                        {latestReading.alerts.map((alert, index) => (
                          <li key={index} className="text-sm">• {alert.message}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="glass-effect rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Analytics & Reports</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="card">
                <h3 className="font-semibold mb-4">Generate Report</h3>
                <button onClick={downloadReport} className="w-full btn-primary">
                  Download CSV Report
                </button>
              </div>
              <div className="card">
                <h3 className="font-semibold mb-4">Data Export</h3>
                <p className="text-sm text-gray-600 mb-4">Export data for government dashboards</p>
                <button className="w-full btn-secondary">
                  API Integration
                </button>
              </div>
              <div className="card">
                <h3 className="font-semibold mb-4">Compliance</h3>
                <p className="text-sm text-green-600">✓ WHO Standards</p>
                <p className="text-sm text-green-600">✓ BIS 10500:2012</p>
                <p className="text-sm text-green-600">✓ Jal Jeevan Mission</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <MapView />
        )}

        {activeTab === 'community' && (
          <div className="space-y-6">
            <div className="glass-effect rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Community & Awareness</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-semibold mb-4">Regional Water Safety</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Delhi NCR</span>
                    <span className="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 rounded-full text-sm font-medium">Grade A</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Mumbai</span>
                    <span className="px-3 py-1 bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 rounded-full text-sm font-medium">Grade B</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Bangalore</span>
                    <span className="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 rounded-full text-sm font-medium">Grade A</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Chennai</span>
                    <span className="px-3 py-1 bg-gradient-to-r from-red-100 to-pink-100 text-red-800 rounded-full text-sm font-medium">Grade C</span>
                  </div>
                </div>
              </div>
              <div className="card">
                <h3 className="font-semibold mb-4">Water Conservation Tips</h3>
                <ul className="text-sm space-y-2 text-gray-600">
                  <li>💧 Fix leaky taps to save 3,000L per month</li>
                  <li>🏠 Use water-efficient appliances</li>
                  <li>🌧️ Harvest rainwater for non-drinking use</li>
                  <li>📱 Report water quality issues immediately</li>
                  <li>🌱 Support local water conservation initiatives</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;