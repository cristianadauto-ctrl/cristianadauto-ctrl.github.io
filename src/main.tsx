import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '@fontsource-variable/archivo/standard.css'
import '@fontsource-variable/fira-code'
import './index.css'
import { iniciarHora } from './hora'

iniciarHora()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
