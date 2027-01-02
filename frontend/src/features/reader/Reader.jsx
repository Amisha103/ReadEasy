import { lazy, Suspense } from 'react'

const EpubReader = lazy(() => import('./EpubReader'))
const PdfReader = lazy(() => import('./PdfReader'))

export default function Reader(props) {
  const View = props.book.pdf ? PdfReader : EpubReader
  return (
    <Suspense fallback={<p>Opening book...</p>}>
      <View {...props} />
    </Suspense>
  )
}
