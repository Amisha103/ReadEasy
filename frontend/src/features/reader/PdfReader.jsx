import { useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

export default function PdfReader({ book, onClose }) {
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  return (
    <section>
      <button onClick={onClose}>Back to library</button>
      <h2>{book.title}</h2>
      <Document file={`/api/books/${book.id}/file`}
        onLoadSuccess={pdf => setTotal(pdf.numPages)}>
        <Page pageNumber={page} />
      </Document>
      <button disabled={page <= 1}
        onClick={() => setPage(page - 1)}>Previous</button>
      <span> Page {page} of {total} </span>
      <button disabled={page >= total}
        onClick={() => setPage(page + 1)}>Next</button>
    </section>
  )
}