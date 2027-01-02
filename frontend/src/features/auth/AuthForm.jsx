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
    <section>
      <input placeholder="Email" value={email}
        onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password (8+ characters)"
        value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={register}>Register</button>
      <button onClick={login}>Log in</button>
      <p>{message}</p>
    </section>
  )
}