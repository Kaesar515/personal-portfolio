/**
 * Created by Ali Ajib - https://aliajib.com
 * Licensed under PolyForm Noncommercial License 1.0.0. See LICENSE.
 */

import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './i18n'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<div>Loading...</div>}>
      <App />
    </Suspense>
  </React.StrictMode>,
)
