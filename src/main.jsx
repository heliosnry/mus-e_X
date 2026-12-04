import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import BanqueProvider from './banque/BanqueProvider.jsx'

// Ordre important : tokens → base → composants → pages
import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'
import './styles/pages.css'
import './styles/verre.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <BanqueProvider>
        <App />
      </BanqueProvider>
    </BrowserRouter>
  </StrictMode>,
)
