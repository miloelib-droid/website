import {
  callClaude,
  guardRequest,
  handleAnthropicError,
  jsonError,
  normalizeSpice,
  readJson,
} from './_lib/anthropic.js'

const PROMPT_MODEL = process.env.PROMPT_MODEL || 'claude-haiku-5-5'

const SPICE_INSTRUCTIONS = {
  family:
    'Spice: Family Friendly. Clean, wholesome-silly humor only. No innuendo, crude language, dark/violent jokes, or adult themes. Think clever kids’-game-night wordplay.',
  pg13:
    'Spice: PG-13. Mild innuendo and light edginess are OK. No explicit sexual content, slurs, or graphic violence.',
  cah:
    'Spice: Cards Against Humanity. Dark, crude, irreverent, adult humor is allowed and encouraged. Still never involve minors in sexual or exploitative content.',
}

function buildSystem(spice, recentPrompts) {
  const recent = recentPrompts.length
    ? recentPrompts.map((p, i) => `${i + 1}. ${p}`).join('\n')
    : '(none)'

  return `You write prompts for a solo Quiplash-style party game called Quipwit.

Generate ONE prompt. Rotate among these formats (pick whichever fits, not always the same one):
- fill-in-the-blank using underscores like ______
- "The worst thing to..."
- "The name of a..."
- "An unlikely..."
- "Breaking news: ..."
- "Your honest [X]..."
- "The real reason..."

Rules:
- Short: under 15 words.
- Open-ended enough for many funny answers.
- Never answerable with a factual / trivia answer.
- ${SPICE_INSTRUCTIONS[spice]}
- Must NOT be similar to any of these recent prompts:
${recent}

Respond with the prompt text only. No quotes, no preamble, no numbering.`
}

function cleanPrompt(text) {
  return String(text || '')
    .replace(/^["'\s]+|["'\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200)
}

export async function POST(request) {
  const blocked = guardRequest(request)
  if (blocked) return blocked

  const body = await readJson(request)
  if (!body || typeof body !== 'object') {
    return jsonError('Expected a JSON body.')
  }

  const spice = normalizeSpice(body.spice)
  const recentPrompts = Array.isArray(body.recentPrompts)
    ? body.recentPrompts
        .filter((p) => typeof p === 'string')
        .map((p) => p.trim().slice(0, 200))
        .filter(Boolean)
        .slice(-30)
    : []

  try {
    const raw = await callClaude({
      model: PROMPT_MODEL,
      maxTokens: 60,
      system: buildSystem(spice, recentPrompts),
      user: 'Write the next Quipwit prompt.',
    })
    const prompt = cleanPrompt(raw)
    if (!prompt) {
      return jsonError('Could not generate a prompt. Please retry.', 502)
    }
    return Response.json({ prompt })
  } catch (error) {
    return handleAnthropicError(error)
  }
}
