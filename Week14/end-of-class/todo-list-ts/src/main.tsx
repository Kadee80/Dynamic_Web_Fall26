import React from 'react'
import ReactDOM from 'react-dom/client'
import {Provider} from 'react-redux'
import './index.css'
import App from './App'
import {store} from './store'

// getElementById can return null: there might be no element with that id.
// TypeScript is right to worry, and the ! says "I have checked the HTML,
// it is there." It is a promise, not a check, and if you are wrong you
// get the same crash you would have had anyway.
const root = ReactDOM.createRoot(document.getElementById('root')!)

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
