import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import api from './services/api';

// Set axios base URL
window.axios = api;

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);