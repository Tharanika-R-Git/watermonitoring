import React, { useState, useEffect } from 'react';
import { MapPin, Droplets, AlertCircle, CheckCircle, Clock } from 'lucide-react';

const MapView = () => {
  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState(null);

  useEffect(() => {
    // Simulate fetching station data
    const mockStations = [
      {
        id: 'RPI001',
        name: 'Delhi - Yamuna River Station',
        location: { lat: 28.6139, lng: 77.2090 },
        status: 'safe',
        lastReading: {
          ph: 7.2,
          tds: 180,
          turbidity: 0.3,
          orp: 650,
          timestamp: new Date().toISOString()
        }
      },
      {
        id: 'RPI002',
        name: 'Mumbai - Mithi River Station',
        location: { lat: 19.0760, lng: 72.8777 },
        status: 'warning',
        lastReading: {
          ph: 6.8,
          tds: 320,
          turbidity: 0.7,
          orp: 580,
          timestamp: new Date().toISOString()
        }
      },
      {
        id: 'RPI003',
        name: 'Bangalore - Vrishabhavathi Station',
        location: { lat: 12.9716, lng: 77.5946 },
        status: 'safe',
        lastReading: {
          ph: 7.4,
          tds: 150,
          turbidity: 0.2,
          orp: 680,
          timestamp: new Date().toISOString()
        }
      },
      {
        id: 'RPI004',
        name: 'Chennai - Cooum River Station',
        location: { lat: 13.0827, lng: 80.2707 },
        status: 'danger',
        lastReading: {
          ph: 5.8,
          tds: 580,
          turbidity: 1.2,
          orp: 420,
          timestamp: new Date().toISOString()
        }
      }
    ];
    setStations(mockStations);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'danger': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'safe': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'danger': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">National Water Monitoring Network</h2>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span>Safe ({stations.filter(s => s.status === 'safe').length})</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
            <span>Warning ({stations.filter(s => s.status === 'warning').length})</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <span>Danger ({stations.filter(s => s.status === 'danger').length})</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Placeholder */}
        <div className="lg:col-span-2">
          <div className="card h-96 relative bg-gradient-to-br from-blue-50 to-green-50">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Interactive Map View</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Real-time monitoring stations across India
                </p>
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  {stations.map((station) => (
                    <div
                      key={station.id}
                      onClick={() => setSelectedStation(station)}
                      className="p-3 bg-white rounded-lg shadow-sm border cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(station.status)}`}></div>
                        {getStatusIcon(station.status)}
                      </div>
                      <h4 className="font-medium text-sm text-gray-900 mb-1">
                        {station.name.split(' - ')[0]}
                      </h4>
                      <p className="text-xs text-gray-500">
                        pH: {station.lastReading.ph} | TDS: {station.lastReading.tds}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Station Details */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold mb-4">Station Details</h3>
            {selectedStation ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                    {getStatusIcon(selectedStation.status)}
                    <span className="ml-2">{selectedStation.name}</span>
                  </h4>
                  <p className="text-sm text-gray-600">
                    Status: <span className="capitalize font-medium">{selectedStation.status}</span>
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h5 className="font-medium text-sm">Current Readings</h5>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-600">pH:</span>
                      <span className="font-medium ml-1">{selectedStation.lastReading.ph}</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-600">TDS:</span>
                      <span className="font-medium ml-1">{selectedStation.lastReading.tds} ppm</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-600">Turbidity:</span>
                      <span className="font-medium ml-1">{selectedStation.lastReading.turbidity} NTU</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-600">ORP:</span>
                      <span className="font-medium ml-1">{selectedStation.lastReading.orp} mV</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-xs text-gray-500">
                  Last updated: {new Date(selectedStation.lastReading.timestamp).toLocaleString()}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Select a station from the map to view details</p>
            )}
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Network Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Stations:</span>
                <span className="font-medium">{stations.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Active Monitoring:</span>
                <span className="font-medium text-green-600">{stations.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Coverage:</span>
                <span className="font-medium">4 Major Cities</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Data Points/Day:</span>
                <span className="font-medium">2,880</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Government Integration</h3>
            <div className="space-y-2 text-sm">
              <p className="text-green-600">✓ Jal Jeevan Mission Portal</p>
              <p className="text-green-600">✓ Smart City Dashboard</p>
              <p className="text-green-600">✓ Ministry of Health API</p>
              <p className="text-green-600">✓ CPCB Data Sharing</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;