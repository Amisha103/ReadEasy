import { useState } from 'react'
import { post } from '../../api/client'

export default function AuthForm({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function register() {
    const res = await post('/api/register',
      JSON.stringify({ email, password }), 'application/json')
    setMessage(res.ok ? 'Registered! Now log in.' : `Failed (${res.status})`)
  }

  async function login() {
    const res = await post('/api/login',
      new URLSearchParams({ username: email, password }))
    if (res.status === 429) {
      return setMessage('Too many attempts. Try again in 15 minutes')
    }
    if (!res.ok) return setMessage('Wrong email or password')
    onLogin()
  }

  return (
    <form className="auth" onSubmit={e => { e.preventDefault(); login() }}>
      <h2>Your books are waiting</h2>
      <input type="email" required autoComplete="email" aria-label="Email" placeholder="Email" value={email}
        onChange={e => setEmail(e.target.value)} />
      <input type="password" required autoComplete="current-password" aria-label="Password" placeholder="Password (8+ characters)"
        value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit">Log in</button>
      <button type="button" className="quiet" onClick={register}>Create account</button>
      <p>{message}</p>
    </form>
  )
}