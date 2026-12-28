import { useEffect, useState } from 'react'

export default function App() {
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    fetch('/api/hello')
      .then(res => res.ok ? res.text() : Promise.reject())
      .then(setMessage)
      .catch(() => setMessage('Could not reach the backend'))
  }, [])

  return <h1>{message}</h1>
}