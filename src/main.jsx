/**
 * Created by Ali Ajib - https://aliajib.com
 * Licensed under PolyForm Noncommercial License 1.0.0. See LICENSE.
 */

import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <React.StrictMode>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

if (root.hasChildNodes() && !document.querySelector('meta[name="error-page"]')) {
  ReactDOM.hydrateRoot(root, app)
} else {
  ReactDOM.createRoot(root).render(app)
}
