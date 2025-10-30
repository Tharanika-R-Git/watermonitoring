import React from 'react';
import { TrendingUp, TrendingDown, Minus, Droplets } from 'lucide-react';

const WaterQualityCard = ({ title, value, unit, status, range, trend }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'from-green-400 to-emerald-500 border-green-300';
      case 'warning': return 'from-yellow-400 to-orange-500 border-yellow-300';
      case 'danger': return 'from-red-400 to-pink-500 border-red-300';
      default: return 'from-gray-400 to-slate-500 border-gray-300';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'safe': return 'bg-gradient-to-br from-green-50 to-emerald-50';
      case 'warning': return 'bg-gradient-to-br from-yellow-50 to-orange-50';
      case 'danger': return 'bg-gradient-to-br from-red-50 to-pink-50';
      default: return 'bg-gradient-to-br from-gray-50 to-slate-50';
    }
  };

  const getTrendIcon = (trend) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const getParameterIcon = (title) => {
    return <Droplets className="h-5 w-5 text-blue-500" />;
  };

  return (
    <div className={`card border-2 ${getStatusBg(status)} hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          {getParameterIcon(title)}
          <h3 className="text-sm font-medium text-gray-700 ml-2">{title}</h3>
        </div>
        {trend !== undefined && getTrendIcon(trend)}
      </div>
      
      <div className="flex items-baseline mb-3">
        <span className="text-3xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toFixed(2) : value}
        </span>
        {unit && <span className="ml-2 text-sm text-gray-500 font-medium">{unit}</span>}
      </div>
      
      <div className="mb-3">
        <div className={`inline-flex px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r ${getStatusColor(status)} text-white shadow-sm`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </div>
      
      {range && (
        <div className="bg-white/50 rounded-lg p-2">
          <p className="text-xs text-gray-600 font-medium">
            Safe range: {range}
          </p>
        </div>
      )}

      {/* Progress bar for visual representation */}
      <div className="mt-3">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full bg-gradient-to-r ${getStatusColor(status)} transition-all duration-500`}
            style={{ 
              width: `${Math.min(100, Math.max(10, 
                title === 'pH' ? (value / 14) * 100 :
                title === 'TDS' ? Math.min((value / 500) * 100, 100) :
                title === 'Turbidity' ? Math.min((value / 2) * 100, 100) :
                title === 'ORP' ? (value / 1000) * 100 : 50
              ))}%`
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default WaterQualityCard;