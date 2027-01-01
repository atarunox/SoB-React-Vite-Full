import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { localMode } from './firebase/firebaseConfig';
import './index.css';
import JoinGate from './components/JoinGate';

const Gate = !localMode && import.meta.env.VITE_REQUIRE_MEMBERSHIP === '1'
  ? React.lazy(() => import('./firebase/MemberGate'))
  : React.Fragment;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <React.Suspense fallback={<p role="status">Loading…</p>}>
      <Gate><JoinGate><App /></JoinGate></Gate>
    </React.Suspense>
  </React.StrictMode>
);

if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    // Production only — register the PWA service worker.
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  } else {
    // Dev — make sure no previously-installed service worker or cache serves
    // stale assets while you're iterating. Preserve unrelated origin caches.
    navigator.serviceWorker.getRegistrations()
      .then((regs) => regs.filter(r => r.active?.scriptURL === location.origin + '/sw.js')
        .forEach(r => r.unregister()))
      .catch(() => {});
    if (window.caches) {
      caches.keys().then(keys => keys.filter(k => k.startsWith('sob-tracker-'))
        .forEach(k => caches.delete(k))).catch(() => {});
    }
  }
}
