import { useEffect, useRef, useState } from 'react'
import ePub from 'epubjs'
import { loadProgress, saveProgress } from '../../api/client'
import PhrasePanel from '../phrases/PhrasePanel'
import NotePanel from '../notes/NotePanel'

export default function EpubReader({ book, onClose }) {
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
      .then(async data => {
        const saved = await loadProgress(book.id)
        if (cancelled) return
        epub = ePub(data)
        rendition.current = epub.renderTo(viewer.current,
          { width: '100%', height: '70vh' })
        rendition.current.on('relocated', location => {
          setSelection(null)
          setHere(location.start.cfi)
          saveProgress(book.id, location.start.cfi)
        })
        rendition.current.on('selected', (cfi, contents) =>
          setSelection({
            text: contents.window.getSelection().toString().trim(),
            location: cfi
          }))
        return rendition.current.display(saved || undefined)
      })
      .catch(err => {
        console.error(err)
        setError('Could not open this book')
      })

    return () => {
      cancelled = true
      rendition.current = null
      epub?.destroy()
    }
  }, [book.id])

  const jump = location => rendition.current?.display(location)

  return (
    <section>
      <button className="quiet" onClick={onClose}>Back to library</button>
      <h2>{book.title}</h2>
      <p role="alert">{error}</p>
      <div className="reader">
        <div>
          <div ref={viewer} className="sheet" />
          <div className="turn">
            <button onClick={() => rendition.current?.prev()}>Previous</button>
            <button onClick={() => rendition.current?.next()}>Next</button>
          </div>
        </div>
        <div>
          <PhrasePanel bookId={book.id} selection={selection} onJump={jump} />
          <NotePanel bookId={book.id} location={here} onJump={jump} />
        </div>
      </div>
    </section>
  )
}
