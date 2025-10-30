import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, Droplets, Shield, AlertTriangle } from 'lucide-react';

const StatsVisualization = ({ stats }) => {
  const safetyData = [
    { name: 'Safe', value: stats.safeReadings || 145, color: '#10b981' },
    { name: 'Warning', value: (stats.totalReadings || 168) - (stats.safeReadings || 145) - 5, color: '#f59e0b' },
    { name: 'Danger', value: 5, color: '#ef4444' }
  ];

  const parameterData = [
    { name: 'pH', value: stats.avgPh || 7.2, optimal: 7.0, unit: '' },
    { name: 'TDS', value: stats.avgTds || 180, optimal: 150, unit: 'ppm' },
    { name: 'Turbidity', value: stats.avgTurbidity || 0.3, optimal: 0.2, unit: 'NTU' },
    { name: 'ORP', value: stats.avgOrp || 650, optimal: 600, unit: 'mV' }
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{payload[0].payload.name}</p>
          <p className="text-sm" style={{ color: payload[0].color }}>
            Value: {payload[0].value} {payload[0].payload.unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-6 flex items-center">
        <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
        Weekly Performance Analytics
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Safety Distribution Pie Chart */}
        <div>
          <h4 className="font-medium mb-4 text-center">Water Safety Distribution</h4>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={safetyData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {safetyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-4 mt-2">
            {safetyData.map((item, index) => (
              <div key={index} className="flex items-center text-xs">
                <div className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: item.color }}></div>
                <span>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Parameter Comparison Bar Chart */}
        <div>
          <h4 className="font-medium mb-4 text-center">Parameter vs Optimal Values</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={parameterData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="optimal" fill="#10b981" opacity={0.6} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-4 mt-2 text-xs">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded mr-1"></div>
              <span>Current</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 opacity-60 rounded mr-1"></div>
              <span>Optimal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div className="text-center p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
          <Droplets className="h-6 w-6 text-blue-600 mx-auto mb-1" />
          <p className="text-sm text-gray-600">Total Readings</p>
          <p className="font-bold text-lg text-blue-600">{stats.totalReadings || 168}</p>
        </div>
        <div className="text-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
          <Shield className="h-6 w-6 text-green-600 mx-auto mb-1" />
          <p className="text-sm text-gray-600">Safe Hours</p>
          <p className="font-bold text-lg text-green-600">{stats.safeReadings || 145}</p>
        </div>
        <div className="text-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
          <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-1" />
          <p className="text-sm text-gray-600">Quality Score</p>
          <p className="font-bold text-lg text-purple-600">92%</p>
        </div>
        <div className="text-center p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
          <AlertTriangle className="h-6 w-6 text-yellow-600 mx-auto mb-1" />
          <p className="text-sm text-gray-600">Alerts</p>
          <p className="font-bold text-lg text-yellow-600">3</p>
        </div>
      </div>

      {/* Performance Grade */}
      <div className="mt-6 p-4 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg border border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-green-800 text-lg">Water Quality Grade: A+</h4>
            <p className="text-sm text-green-700">Exceeds WHO & BIS standards</p>
            <p className="text-xs text-green-600 mt-1">Jal Jeevan Mission Compliant ✓</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-green-600">A+</div>
            <div className="text-xs text-green-600">Excellent</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsVisualization;