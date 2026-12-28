import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel/400.css'
import '@fontsource/cinzel/700.css'
import '@fontsource/cinzel/900.css'
import './styles/base.css'
import './styles/chart.css'
import './styles/detail.css'
import './styles/home.css'
import './styles/runes.css'
import './styles/runewords.css'
import './styles/runeword-detail.css'
import './styles/builds.css'
import { initAnalytics } from './lib/analytics'
import { App } from './App'

initAnalytics()

const container = document.getElementById('root')
if (!container) {
  throw new Error('Root element #root is missing from index.html')
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
