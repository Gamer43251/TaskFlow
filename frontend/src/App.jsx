import { useEffect, useState } from 'react'
import { checkApiHealth } from './services/api'
import './App.css'

function App() {
  const [apiStatus, setApiStatus] = useState('Checking...')

  useEffect(() => {
    checkApiHealth()
      .then(data => {
        setApiStatus(data.status)
      })
      .catch(error => {
        console.error('API connection error:', error)
        setApiStatus('Disconnected')
      })
  }, [])

  return (
    <div>
      <h1>TaskFlow</h1>
      <p>Task Management Application</p>

      <h2>Backend Connection</h2>
      <p>API Status: {apiStatus}</p>
    </div>
  )
}

export default App