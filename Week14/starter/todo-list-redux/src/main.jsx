import React from 'react'
import ReactDOM from 'react-dom/client'
import {Provider} from 'react-redux'
import './index.css'
import App from './App'
import {store} from './store'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    {/* Same shape as the context Provider it replaces, and it is doing the
        same job. The difference is that we did not have to write it. */}
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
