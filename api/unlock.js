import { guardRequest } from './_lib/anthropic.js'

export async function POST(request) {
  const blocked = guardRequest(request)
  if (blocked) return blocked
  return Response.json({ ok: true })
}
