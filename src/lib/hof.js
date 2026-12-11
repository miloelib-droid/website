const KEY = 'quipwit_hof'

export function loadHof() {
  try {
    if (typeof window === 'undefined') return []
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((row) => row && typeof row === 'object' && row.prompt && row.answer)
  } catch {
    return []
  }
}

function saveHof(entries) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries))
    return true
  } catch {
    return false
  }
}

export function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `hof_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export function isSaved(entries, prompt, answer) {
  return entries.some((e) => e.prompt === prompt && e.answer === answer)
}

export function toggleSave(entries, payload) {
  const existing = entries.find((e) => e.prompt === payload.prompt && e.answer === payload.answer)
  let next
  if (existing) {
    next = entries.filter((e) => e.id !== existing.id)
  } else {
    next = [
      {
        id: makeId(),
        prompt: payload.prompt,
        answer: payload.answer,
        score: payload.score,
        claudeAnswers: payload.claudeAnswers || [],
        feedback: payload.feedback || '',
        spice: payload.spice,
        roast: Boolean(payload.roast),
        savedAt: new Date().toISOString(),
      },
      ...entries,
    ]
  }
  saveHof(next)
  return next
}

export function deleteEntry(entries, id) {
  const next = entries.filter((e) => e.id !== id)
  saveHof(next)
  return next
}

export function clearHof() {
  saveHof([])
  return []
}
