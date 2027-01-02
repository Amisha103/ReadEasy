import { useEffect, useRef, useState } from 'react'
import ePub from 'epubjs'
import PhrasePanel from '../phrases/PhrasePanel'
import NotePanel from '../notes/NotePanel'
export default function Reader({ book, onClose }) {
  const viewer = useRef(null)
  const rendition = useRef(null)
  const [error, setError] = useState('')
  const [selection, setSelection] = useState(null)
  const [here, setHere] = useState(null)
  useEffect(() => {
    let epub
    let cancelled = false

    fetch(`/api/books/${book.id}/file`)
      .then(res => {
        if (!res.ok) throw new Error()
        return res.arrayBuffer()
      })
      .then(data => {
        if (cancelled) return
        epub = ePub(data)
        rendition.current = epub.renderTo(viewer.current,
          { width: '100%', height: '70vh' })
        return rendition.current.display()
      })
      .catch(() => setError('Could not open this book'))
     rendition.current.on('selected', (cfi, contents) =>
  setSelection({
    text: contents.window.getSelection().toString().trim(),
    location: cfi
  }))
    return () => {
      cancelled = true
      rendition.current = null
      epub?.destroy()
    }
  }, [book.id])

  return (
    <section>
      <button onClick={onClose}>Back to library</button>
      <h2>{book.title}</h2>
      <p>{error}</p>
      <div ref={viewer} style={{ background: 'white' }} />
      <button onClick={() => rendition.current?.prev()}>Previous</button>
      <button onClick={() => rendition.current?.next()}>Next</button>
      <PhrasePanel bookId={book.id} selection={selection}
  onJump={location => rendition.current?.display(location)} />
  <NotePanel bookId={book.id} location={here}
  onJump={location => rendition.current?.display(location)} />
    </section>
  )
}