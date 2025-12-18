import axios from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8000/api'

// Optional dev bearer token: set VITE_DEV_BEARER in .env to bypass interactive login during development
const DEV_BEARER = (import.meta.env.VITE_DEV_BEARER as string | undefined) || ''
// Optional bypass: set VITE_DEV_BYPASS_AUTH=true to skip adding Authorization header at all
const DEV_BYPASS_AUTH = (import.meta.env.VITE_DEV_BYPASS_AUTH as string | undefined) || ''

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests (prefer localStorage token, fall back to VITE_DEV_BEARER in dev)
api.interceptors.request.use((config) => {
  // If developer explicitly requests bypassing auth, do nothing
  if (DEV_BYPASS_AUTH && DEV_BYPASS_AUTH.toLowerCase() === 'true') {
    return config
  }

  const tokenFromStorage = localStorage.getItem('access_token')
  const token = tokenFromStorage || DEV_BEARER || null
  if (token) {
    // ensure headers object exists
    config.headers = config.headers || {}
    ;(config.headers as any).Authorization = `Bearer ${token}`
  }
  return config
})

export default api
