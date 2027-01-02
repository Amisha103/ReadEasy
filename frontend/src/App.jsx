import { useEffect, useState } from 'react'
import AuthForm from './features/auth/AuthForm'
import Library from './features/library/Library'
import { post } from './api/client'
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    fetch('/api/hello') // gets the security cookie
    fetch('/api/me').then(r => setLoggedIn(r.ok))
    const expired = () => setLoggedIn(false)
    window.addEventListener('session-expired', expired)
    return () => window.removeEventListener('session-expired', expired)
  }, [])

  return (
    <main>
      <header>
      <h1>ReadEasy</h1>
        {loggedIn && (
          <button className="quiet" onClick={() => post('/api/logout')
            .then(() => window.location.reload())}>Log out</button>
        )}
      </header>
      {loggedIn
        ? <Library />
        : <AuthForm onLogin={() => setLoggedIn(true)} />}
    </main>
  )
}