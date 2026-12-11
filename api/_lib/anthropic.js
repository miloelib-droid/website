import Anthropic from '@anthropic-ai/sdk'

const RATE_WINDOW_MS = 60_000
const RATE_MAX = 30
const hitsByIp = new Map()

let judgeDay = ''
let judgeCount = 0

export function jsonError(message, status = 400) {
  return Response.json({ error: message }, { status })
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}

export function rateLimit(ip) {
  const now = Date.now()
  const recent = (hitsByIp.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX) {
    hitsByIp.set(ip, recent)
    return false
  }
  recent.push(now)
  hitsByIp.set(ip, recent)
  return true
}

export function passcodeGate(request) {
  const expected = process.env.GAME_PASSCODE
  if (!expected) {
    return jsonError('Game isn’t configured yet. Missing GAME_PASSCODE.', 500)
  }
  const provided =
    request.headers.get('x-game-passcode') ||
    request.headers.get('X-Game-Passcode') ||
    ''
  if (!provided.trim()) {
    return jsonError('Passcode required.', 401)
  }
  if (provided !== expected) {
    return jsonError('That passcode isn’t right.', 401)
  }
  return null
}

export function checkJudgeCap() {
  const max = Number(process.env.MAX_JUDGE_CALLS_PER_DAY || 300)
  const today = new Date().toISOString().slice(0, 10)
  if (judgeDay !== today) {
    judgeDay = today
    judgeCount = 0
  }
  if (judgeCount >= max) return false
  judgeCount += 1
  return true
}

export async function readJson(request) {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    const err = new Error('missing_api_key')
    err.code = 'missing_api_key'
    throw err
  }
  return new Anthropic({ apiKey })
}

export function stripJsonFences(text) {
  return String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

export function parseJsonSafe(text) {
  try {
    return JSON.parse(stripJsonFences(text))
  } catch {
    return null
  }
}

export function extractText(message) {
  if (!message?.content) return ''
  return message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim()
}

export async function callClaude({ model, maxTokens, system, user }) {
  const client = getClient()
  const message = await client.messages.create({
    model,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: user }],
  })
  return extractText(message)
}

export function handleAnthropicError(error) {
  console.error('Anthropic error:', error?.message || error)
  if (error?.code === 'missing_api_key') {
    return jsonError('Game isn’t configured yet. Missing ANTHROPIC_API_KEY.', 500)
  }
  const status = error?.status
  if (status === 429) {
    return jsonError('The judges are slammed. Try again in a moment.', 429)
  }
  if (status === 401 || status === 403) {
    return jsonError('The server API key was rejected. Check ANTHROPIC_API_KEY.', 500)
  }
  return jsonError('The comedy writers hit a snag. Please retry.', 502)
}

export function methodNotAllowed() {
  return jsonError('Method not allowed', 405)
}

export function guardRequest(request) {
  if (request.method !== 'POST') return methodNotAllowed()
  if (!rateLimit(getClientIp(request))) {
    return jsonError('Slow down — too many requests. Try again in a minute.', 429)
  }
  const passcodeError = passcodeGate(request)
  if (passcodeError) return passcodeError
  return null
}

export const SPICE_VALUES = new Set(['family', 'pg13', 'cah'])

export function normalizeSpice(value) {
  const spice = String(value || '').toLowerCase()
  return SPICE_VALUES.has(spice) ? spice : 'pg13'
}
