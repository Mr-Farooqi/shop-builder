import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import './index.css';

// Capture native PWA install prompt globally before any route mounts
window.__shopInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__shopInstallPrompt = e;
  window.dispatchEvent(new CustomEvent('shop-install-available'));
});

window.addEventListener('appinstalled', () => {
  window.__shopInstallPrompt = null;
  window.dispatchEvent(new CustomEvent('shop-install-done'));
});

// Register Service Worker so Chrome treats every shop as a 1-click installable Web App
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
