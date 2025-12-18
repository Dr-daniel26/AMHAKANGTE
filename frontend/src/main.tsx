
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/index.css'
import './i18n';

// If a developer bearer token is provided via Vite env, store it in localStorage
// so API calls from the browser use it automatically during development.
const DEV_BEARER = (import.meta.env.VITE_DEV_BEARER as string | undefined) || '';
const DEV_BYPASS = (import.meta.env.VITE_DEV_BYPASS_AUTH as string | undefined) || '';
if (DEV_BEARER) {
  try {
    localStorage.setItem('access_token', DEV_BEARER);
    // eslint-disable-next-line no-console
    console.info('Dev access token set from VITE_DEV_BEARER');
  } catch (e) {
    // ignore
  }
} else if (DEV_BYPASS && DEV_BYPASS.toLowerCase() === 'true') {
  // When bypass enabled, ensure no token interferes
  try { localStorage.removeItem('access_token'); } catch (e) {}
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
