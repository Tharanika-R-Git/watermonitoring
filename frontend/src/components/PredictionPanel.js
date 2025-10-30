import React from 'react';
import { Brain, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

const PredictionPanel = ({ predictions }) => {
  if (!predictions || predictions.error) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Brain className="h-5 w-5 mr-2 text-purple-600" />
          AI Prediction Zone
        </h3>
        <p className="text-gray-500">Insufficient data for predictions. Need more historical readings.</p>
      </div>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'safe': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'danger': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default: return <TrendingUp className="h-5 w-5 text-blue-500" />;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'safe': return 'Water will remain safe for consumption';
      case 'warning': return 'Moderate contamination risk predicted';
      case 'danger': return 'High contamination risk - immediate action needed';
      default: return 'Monitoring water quality trends';
    }
  };

  const confidenceColor = predictions.confidence > 0.8 ? 'text-green-600' : 
                         predictions.confidence > 0.6 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="card bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Brain className="h-5 w-5 mr-2 text-purple-600" />
        AI Prediction Zone
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium mb-3 flex items-center">
            {getStatusIcon(predictions.quality?.status)}
            <span className="ml-2">Next 48 Hours Forecast</span>
          </h4>
          <p className="text-sm text-gray-700 mb-2">
            {getStatusMessage(predictions.quality?.status)}
          </p>
          <p className={`text-sm font-medium ${confidenceColor}`}>
            AI Confidence: {(predictions.confidence * 100).toFixed(0)}%
          </p>
        </div>
        
        <div>
          <h4 className="font-medium mb-3">Predicted Parameters</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>pH Level:</span>
              <span className="font-medium">{predictions.parameters?.ph?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span>TDS:</span>
              <span className="font-medium">{predictions.parameters?.tds?.toFixed(0) || 'N/A'} ppm</span>
            </div>
            <div className="flex justify-between">
              <span>Turbidity:</span>
              <span className="font-medium">{predictions.parameters?.turbidity?.toFixed(2) || 'N/A'} NTU</span>
            </div>
            <div className="flex justify-between">
              <span>ORP:</span>
              <span className="font-medium">{predictions.parameters?.orp?.toFixed(0) || 'N/A'} mV</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-white bg-opacity-70 rounded-lg">
        <p className="text-xs text-gray-600">
          <strong>AI Analysis:</strong> Based on historical trends, seasonal patterns, and current readings. 
          Predictions update every hour using machine learning models trained on water quality data.
        </p>
      </div>
    </div>
  );
};

export default PredictionPanel;