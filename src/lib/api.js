import { readSession } from '../hooks/useLocalStorage.js'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, body) {
  const passcode = readSession('quipwit_passcode', '')
  let res
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Game-Passcode': passcode,
      },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Could not reach the server. Is `vercel dev` running?', 0)
  }

  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new ApiError(
      res.status === 404
        ? 'API routes are not running. Use `vercel dev` so /api/prompt and /api/judge work.'
        : 'Could not reach the game server. Please retry.',
      res.status,
    )
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(data.error || 'Something went wrong. Please retry.', res.status)
  }
  return data
}

export function unlock() {
  return request('/api/unlock', {})
}

export function fetchPrompt({ spice, recentPrompts }) {
  return request('/api/prompt', { spice, recentPrompts })
}

export function judgeAnswer(payload) {
  return request('/api/judge', payload)
}
