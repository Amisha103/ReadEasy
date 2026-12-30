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