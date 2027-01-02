import { useEffect, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import { loadProgress, saveProgress } from '../../api/client'
import PhrasePanel from '../phrases/PhrasePanel'
import NotePanel from '../notes/NotePanel'
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

export default function PdfReader({ book, onClose }) {
  const [page, setPage] = useState(null)
  const [total, setTotal] = useState(0)
  const [selection, setSelection] = useState(null)

  useEffect(() => {
    loadProgress(book.id)
      .then(saved => setPage(Number(saved) || 1))
      .catch(() => setPage(1))
  }, [book.id])

  const goTo = next => {
    setSelection(null)
    setPage(next)
    saveProgress(book.id, String(next))
  }

  return (
    <section>
      <button onClick={onClose}>Back to library</button>
      <h2>{book.title}</h2>

      <div onMouseUp={() => setSelection({
        text: window.getSelection().toString().trim(),
        location: String(page)
      })}>
        <Document file={`/api/books/${book.id}/file`}
          onLoadSuccess={pdf => setTotal(pdf.numPages)}>
          {page && <Page pageNumber={page} />}
        </Document>
      </div>

      <button disabled={!page || page <= 1}
        onClick={() => goTo(page - 1)}>Previous</button>
      <span> Page {page} of {total} </span>
      <button disabled={!page || page >= total}
        onClick={() => goTo(page + 1)}>Next</button>

      <PhrasePanel bookId={book.id} selection={selection}
        onJump={location => goTo(Number(location))} />
        <NotePanel bookId={book.id} location={page && String(page)}
  onJump={location => goTo(Number(location))} />
    </section>
  )
}