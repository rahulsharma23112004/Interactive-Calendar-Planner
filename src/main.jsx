import React from 'react'
import { createRoot } from 'react-dom/client'
import Index from './pages/index.jsx'
import './index.css'

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('Missing #root element')

createRoot(rootEl).render(
  <React.StrictMode>
    <Index />
  </React.StrictMode>,
)

