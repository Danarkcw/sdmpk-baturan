const API_URL = import.meta.env.VITE_API_URL ?? ''

export function apiUrl(path) {
  return `${API_URL}${path}`
}

export class ApiError extends Error {
  constructor(status, body, url) {
    super(`Permintaan gagal (${status})`)
    this.status = status
    this.body = body
    this.url = url
  }
}

async function parseResponse(res, url) {
  if (res.ok) {
    if (res.status === 204) return null
    return res.json()
  }
  let body = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  throw new ApiError(res.status, body, url)
}

export async function apiGet(path, token = null) {
  const res = await fetch(apiUrl(path), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  return parseResponse(res, path)
}

export async function apiPost(path, data, { token = null } = {}) {
  let headers = {}
  let body
  if (data instanceof FormData) {
    body = data
  } else {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(data)
  }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(apiUrl(path), { method: 'POST', headers, body })
  return parseResponse(res, path)
}

export async function apiPatch(path, data, { token = null } = {}) {
  let headers = {}
  let body
  if (data instanceof FormData) {
    body = data
  } else {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(data)
  }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(apiUrl(path), { method: 'PATCH', headers, body })
  return parseResponse(res, path)
}

export async function apiDelete(path, token = null) {
  const res = await fetch(apiUrl(path), {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  return parseResponse(res, path)
}
