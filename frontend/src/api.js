// frontend/src/api.js
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/$/, '')

async function request(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  if (token) headers.Authorization = 'Bearer ' + token

  const ctrl = new AbortController()
  const timeout = setTimeout(() => ctrl.abort(), 10000) // 10초 타임아웃

  try {
    const res = await fetch(BASE + path, { ...options, headers, signal: ctrl.signal })

    let data = null
    try { data = await res.json() } catch { data = null }

    if (!res.ok) {
      return { error: { code: res.status, message: data?.error?.message || res.statusText || 'Request failed' } }
    }
    return data
  } catch (e) {
    const msg = e?.name === 'AbortError' ? '요청 시간이 초과되었습니다.' : (e?.message || '네트워크 오류')
    return { error: { code: 'NETWORK', message: msg } }
  } finally {
    clearTimeout(timeout)
  }
}

export const get   = (p) => request(p)
export const post  = (p, body) => request(p, { method: 'POST',  body: JSON.stringify(body || {}) })
export const patch = (p, body) => request(p, { method: 'PATCH', body: JSON.stringify(body || {}) })
export const del   = (p) => request(p, { method: 'DELETE' })
