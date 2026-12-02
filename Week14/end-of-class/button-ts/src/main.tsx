import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'

// getElementById can return null, because there might be no element
// with that id. TypeScript is right to worry and will not let you hand
// a maybe-null to createRoot.
//
// The ! on the end says "I have read the HTML, it is there." It checks
// nothing. It is a promise you are making, and if you are wrong you get
// exactly the crash you would have had anyway.
const root = ReactDOM.createRoot(document.getElementById('root')!)

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
