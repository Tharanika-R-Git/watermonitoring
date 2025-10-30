import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';

const ChartComponent = ({ title, data, type = 'line' }) => {
  const formatXAxisLabel = (tickItem) => {
    return format(new Date(tickItem), 'HH:mm');
  };

  const formatTooltipLabel = (label) => {
    return format(new Date(label), 'MMM dd, HH:mm');
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900">
            {formatTooltipLabel(label)}
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(2)} {getUnit(entry.name)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getUnit = (parameter) => {
    switch (parameter) {
      case 'pH': return '';
      case 'TDS': return 'ppm';
      case 'Turbidity': return 'NTU';
      case 'ORP': return 'mV';
      default: return '';
    }
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={formatXAxisLabel}
              stroke="#666"
              fontSize={12}
            />
            <YAxis stroke="#666" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="ph" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ r: 3 }}
              name="pH"
            />
            <Line 
              type="monotone" 
              dataKey="tds" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ r: 3 }}
              name="TDS"
            />
            <Line 
              type="monotone" 
              dataKey="turbidity" 
              stroke="#f59e0b" 
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Turbidity"
            />
            <Line 
              type="monotone" 
              dataKey="orp" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={{ r: 3 }}
              name="ORP"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChartComponent;