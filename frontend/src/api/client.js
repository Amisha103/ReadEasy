const token = () =>
  decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '')

const request = async (url, options) => {
  const res = await fetch(url, options)
  if (res.status === 401 && url !== '/api/login') {
    window.dispatchEvent(new Event('session-expired'))
  }
  return res
}

export const get = url => request(url)

export const errorText = async res => {
  const body = await res.json().catch(() => null)
  return body?.detail ?? `Something went wrong (${res.status})`
}

export const post = (url, body, type) =>
  request(url, {
    method: 'POST',
    headers: {
      'X-XSRF-TOKEN': token(),
      ...(type && { 'Content-Type': type })
    },
    body
  })

export const remove = url =>
  request(url, { method: 'DELETE', headers: { 'X-XSRF-TOKEN': token() } })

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