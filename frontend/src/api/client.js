const token = () =>
  decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '')

export const post = (url, body, type) =>
  fetch(url, {
    method: 'POST',
    headers: {
      'X-XSRF-TOKEN': token(),
      ...(type && { 'Content-Type': type })
    },
    body
  })

export const remove = url =>
  fetch(url, { method: 'DELETE', headers: { 'X-XSRF-TOKEN': token() } })

export const saveProgress = (bookId, position) =>
  fetch(`/api/books/${bookId}/progress`, {
    method: 'PUT',
    headers: { 'X-XSRF-TOKEN': token(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ position })
  })

export const loadProgress = async bookId => {
  const res = await fetch(`/api/books/${bookId}/progress`)
  if (!res.ok) throw new Error('Could not load progress')
  return (await res.json()).position
}