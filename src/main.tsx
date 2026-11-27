import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Keypad } from './ui/Keypad'
import './ui/install'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Keypad />
  </StrictMode>,
)

// Offline-Betrieb fuer die installierte App — nur im fertigen Build, beim
// Entwickeln wuerde der Zwischenspeicher alte Staende festhalten.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* ohne Offline-Modus geht es auch */ });
  });
}
