import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'

if ('serviceWorker' in navigator && process.env.VITE_ENABLE_SERVICE_WORKER !== 'false') {
  navigator.serviceWorker
    .register('/service-worker.js')
    .catch((error) => console.error('Service worker registration failed:', error));
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
