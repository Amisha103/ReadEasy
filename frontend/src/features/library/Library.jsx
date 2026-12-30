import { useEffect, useState } from 'react'

export default function Library({ token }) {
  const [books, setBooks] = useState([])
  const [message, setMessage] = useState('')

  const load = () =>
    fetch('/api/books').then(r => r.ok ? r.json() : []).then(setBooks)

  useEffect(() => { load() }, [])

  async function upload(e) {
    const input = e.target
    const file = input.files[0]
    if (!file) return
    const body = new FormData()
    body.append('file', file)
    setMessage('Uploading...')
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': token() },
      body
    })
    setMessage(res.ok ? 'Uploaded!' : `Upload failed (${res.status})`)
    input.value = ''
    load()
  }

  return (
    <section>
      <h2>My library</h2>
      <input type="file" accept=".epub" onChange={upload} />
      <p>{message}</p>
      <ul>{books.map(b => <li key={b.id}>{b.title}</li>)}</ul>
    </section>
  )
}