import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { QueryClientProvider } from '@tanstack/react-query'
import { shellQueryClient } from './queryClient.js'
import { initAnalytics } from './cloud/analytics.js'
import './styles.css'

// Analytics lazy initialisieren — feuert erst nach erstem Paint, damit
// GA4/PostHog den App-Start nicht blockieren. No-Op ohne Env-Keys.
if (typeof window !== 'undefined') {
  requestIdleCallback(() => initAnalytics(), { timeout: 3000 })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={shellQueryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
)
