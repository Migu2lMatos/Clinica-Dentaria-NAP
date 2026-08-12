import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

/* Fontes auto-alojadas: sem pedidos a terceiros, sem cookies, sem depender
   da disponibilidade do Google Fonts. `swap` para não bloquear a pintura. */
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/inter-tight'
import '@fontsource/dm-mono/400.css'

import './styles/tokens.css'
import './styles/base.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
