import { useEffect, useState } from 'react'
import { post, remove } from '../../api/client'

export default function NotePanel({ bookId, location, onJump }) {
  const [notes, setNotes] = useState([])
  const [content, setContent] = useState('')
  const url = `/api/books/${bookId}/notes`

  const load = () =>
    fetch(url).then(r => r.ok ? r.json() : []).then(setNotes)

  useEffect(() => { load() }, [bookId])

  async function save() {
    const res = await post(url,
      JSON.stringify({ content, location }), 'application/json')
    if (!res.ok) return alert(`Could not save (${res.status})`)
    setContent('')
    load()
  }

  return (
    <aside className="panel notes">
      <h3>Sticky notes</h3>
      <textarea value={content} placeholder="Your thought or summary"
        onChange={e => setContent(e.target.value)} />
      <button disabled={!content.trim()} onClick={save}>Add note</button>
      <ul>
        {notes.map(n => (
          <li key={n.id}>
            {n.content}
            <div>
            {n.location &&
              <button onClick={() => onJump(n.location)}>Go to</button>}
            <button onClick={() => remove(`${url}/${n.id}`).then(load)}>
              Delete
            </button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  )
}