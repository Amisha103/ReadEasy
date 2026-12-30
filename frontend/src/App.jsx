import { useEffect, useState } from 'react'
import AuthForm from './features/auth/AuthForm'
import Library from './features/library/Library'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    fetch('/api/hello') // gets the security cookie
    fetch('/api/me').then(r => setLoggedIn(r.ok))
  }, [])

  return (
    <main>
      <h1>ReadEasy</h1>
      {loggedIn
        ? <Library />
        : <AuthForm onLogin={() => setLoggedIn(true)} />}
    </main>
  )
}