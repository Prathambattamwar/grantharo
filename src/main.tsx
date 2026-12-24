import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LandingPage from './pages/LandingPage';
import './index.css';

const isPublicWebRoot =
  (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
  (window.location.pathname === '/' || window.location.pathname === '/index.html');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isPublicWebRoot ? <LandingPage /> : <App />}
  </React.StrictMode>,
);
