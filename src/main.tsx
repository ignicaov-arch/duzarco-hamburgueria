import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const RELOAD_GUARD_KEY = 'dz_chunk_reload_ts';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    const now = Date.now();
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
    if (now - last > 15_000) {
      event.preventDefault();
      sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
      window.location.reload();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
