import EpubReader from './EpubReader'
import PdfReader from './PdfReader'

export default function Reader(props) {
  return props.book.pdf
    ? <PdfReader {...props} />
    : <EpubReader {...props} />
}
