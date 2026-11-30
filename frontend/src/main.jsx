import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Fuente Baloo 2 servida desde el propio sitio (sin Google Fonts). Sólo el alfabeto latino, que alcanza para
// el español; cada peso se descarga recién cuando la página lo usa
import '@fontsource/baloo-2/latin-400.css'
import '@fontsource/baloo-2/latin-500.css'
import '@fontsource/baloo-2/latin-600.css'
import '@fontsource/baloo-2/latin-700.css'
import '@fontsource/baloo-2/latin-800.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Sin transiciones: los buscadores de Normas y Boletines guardan lo que se escribe en la URL,
        y un input controlado no puede actualizarse dentro de una transición (se trababa al tipear) */}
    {/* basename: el sitio puede publicarse en una carpeta (ej. /apps/legislacion/), según SITIO_URL */}
    <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
