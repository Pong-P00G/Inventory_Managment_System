import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/invoice-print.css'
import App from './App.jsx'
import './styles/global.css'
import { Provider } from 'react-redux'
import { store } from './store/store.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)
