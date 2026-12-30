import { useEffect, useState } from 'react'
import { post } from '../../api/client'
import Reader from '../reader/Reader'
export default function Library({ token }) {
  const [books, setBooks] = useState([])
  const [message, setMessage] = useState('')
  const [selected, setSelected] = useState(null)
  const load = () =>
    fetch('/api/books').then(r => r.ok ? r.json() : []).then(setBooks)

  useEffect(() => { load() }, [])

 async function upload(e) {
  const input = e.target
  const file = input.files[0]
  if (!file) return
  if (file.size > 50 * 1024 * 1024) {
    setMessage('This file is over 50 MB')
    input.value = ''
    return
  }
  const body = new FormData()
  body.append('file', file)
  setMessage('Uploading...')
  try {
    const res = await post('/api/books', body)
    setMessage(res.ok ? 'Uploaded!' : `Upload failed (${res.status})`)
    load()
  } catch (err) {
  console.error(err)
  setMessage(`Upload error: ${err.message}`)
}
  input.value = ''
}
if (selected) {
  return <Reader book={selected} onClose={() => setSelected(null)} />
}
  return (
    <section>
      <h2>My library</h2>
      <input type="file" accept=".pdf,.epub,application/pdf,application/epub+zip"
  onChange={upload} />
      <p>{message}</p>
      <ul>
  {books.map(b => (
    <li key={b.id}>
      <button onClick={() => setSelected(b)}>{b.title}</button>
    </li>
  ))}
</ul>
    </section>
  )
}