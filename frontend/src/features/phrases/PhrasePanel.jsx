import { useEffect, useState } from 'react'
import { post, remove } from '../../api/client'

export default function PhrasePanel({ bookId, selection, onJump }) {
  const [phrases, setPhrases] = useState([])
  const url = `/api/books/${bookId}/phrases`

  const load = () =>
    fetch(url).then(r => r.ok ? r.json() : []).then(setPhrases)

  useEffect(() => { load() }, [bookId])

  async function save() {
    const res = await post(url, JSON.stringify(selection), 'application/json')
    if (res.ok) load()
    else alert(`Could not save (${res.status})`)
  }

  return (
    <aside className="panel phrases">
      <button disabled={!selection?.text}
        onMouseDown={e => e.preventDefault()} onClick={save}>
        Save selected phrase
      </button>
      <ul>
        {phrases.map(p => (
          <li key={p.id}>
            “{p.text}”
            <div>
            <button onClick={() => onJump(p.location)}>Go to</button>
            <button onClick={() => remove(`${url}/${p.id}`).then(load)}>
              Delete
            </button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  )
}