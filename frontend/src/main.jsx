import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import VisualBootstrap from './features/visuals/VisualBootstrap.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <VisualBootstrap />
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
