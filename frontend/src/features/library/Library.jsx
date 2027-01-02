import { useEffect, useState } from 'react'
import { errorText, get, post, remove } from '../../api/client'
import Reader from '../reader/Reader'
export default function Library() {
  const [books, setBooks] = useState([])
  const [message, setMessage] = useState('')
  const [selected, setSelected] = useState(null)
  const load = () =>
    get('/api/books').then(r => r.ok ? r.json() : []).then(setBooks)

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
    setMessage(res.ok ? 'Uploaded!' : await errorText(res))
    load()
  } catch (err) {
  console.error(err)
  setMessage(`Upload error: ${err.message}`)
}
  input.value = ''
}
async function deleteBook(book) {
  if (!window.confirm(`Delete "${book.title}" with its notes and phrases?`)) return
  const res = await remove(`/api/books/${book.id}`)
  setMessage(res.ok ? 'Book deleted' : await errorText(res))
  load()
}
if (selected) {
  return <Reader book={selected} onClose={() => setSelected(null)} />
}
  return (
    <section>
      <h2>My library</h2>
      <label className="upload">Add a book
        <input type="file" accept=".pdf,.epub,application/pdf,application/epub+zip"
          onChange={upload} />
      </label>
      <p role="status">{message}</p>
      {books.length === 0 && <p>Your shelf is empty. Add a PDF or EPUB to start reading.</p>}
      <ul className="shelf">
        {books.map(b => (
          <li key={b.id}>
            <button className="cover" onClick={() => setSelected(b)}>{b.title}</button>
            <button className="quiet" aria-label={`Delete ${b.title}`}
              onClick={() => deleteBook(b)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
