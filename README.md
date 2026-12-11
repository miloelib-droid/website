# Quipwit

A solo, single-player Quiplash-style web game. You answer funny prompts; Claude scores you, writes two competing answers, and tells you who won.

Stack: **Vite + React + Tailwind CSS**, with **Vercel serverless functions** in `/api` calling the official Anthropic SDK. Persistence is **localStorage only** — no accounts, no database.

## Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` and set:

```
ANTHROPIC_API_KEY=sk-ant-...
GAME_PASSCODE=your-shared-passcode
```

Both are required. The start screen always asks for the passcode; `/api/prompt` and `/api/judge` reject requests that don’t send a matching `X-Game-Passcode` header.

Optional:

| Variable | Default | Purpose |
|---|---|---|
| `PROMPT_MODEL` | `claude-haiku-5-5` | Prompt generation |
| `JUDGE_MODEL` | `claude-sonnet-5-5` | Scoring + Claude's answers |
| `MAX_JUDGE_CALLS_PER_DAY` | `300` | Soft in-memory cap on `/api/judge` |

`ANTHROPIC_API_KEY` is **server-only**. Do not prefix it with `VITE_`. Vite only exposes `VITE_*` vars to the browser; this key must never ship in the client bundle.

## Local development

API routes live in `/api` and only run under the Vercel dev server (plain `npm run dev` / Vite will serve the UI but `/api/prompt` and `/api/judge` will 404).

```bash
npm i -g vercel
vercel dev
```

Open the URL it prints (usually `http://localhost:3000`). The page stays blank until you enter the passcode. It is stored in `sessionStorage` for the tab.

## Deploy

```bash
vercel
```

Then add env vars in the Vercel dashboard (or with the CLI):

```bash
vercel env add ANTHROPIC_API_KEY
# optional:
vercel env add PROMPT_MODEL
vercel env add JUDGE_MODEL
vercel env add GAME_PASSCODE
vercel env add MAX_JUDGE_CALLS_PER_DAY
```

Deploy production:

```bash
vercel --prod
```

After linking a Git repo, pushes deploy automatically.

## How to tweak the judge's harshness

The judge **system prompt** lives in [`api/judge.js`](api/judge.js), function `buildSystem`.

The lines that actually move the scale:

1. **Scale anchors** — “Average answers land at 4-5, NOT 7” and the 1–10 band descriptions. Soften or harden those sentences first.
2. **Calibration examples** for *“The worst thing to hear from your GPS:”* — these teach the model what a 3 vs a 6 looks like. Swap in examples that match the bar you want.
3. **Heavy penalties** — generic answers, memes, restating the prompt, one-word non-answers, score-begging.
4. **Roast Mode** (`roastBlock`) — “about 1 point harsher on average.” Change that offset if roast scoring feels too mean or too kind.
5. **`max_tokens: 500`** on the judge call and **`max_tokens: 60`** on the prompt call are cost controls, not taste controls.

Prompt generation (formats, spice, “under 15 words”) lives in [`api/prompt.js`](api/prompt.js).

Shared client, JSON fence-stripping, rate limit, passcode, and daily judge cap: [`api/_lib/anthropic.js`](api/_lib/anthropic.js).

## Notes

- Only the last **5** judged rounds are sent as `history` to `/api/judge`, no matter how long the session runs.
- The daily judge cap is **in-memory per serverless instance**. It is a backstop, not a perfect global quota.
- Hall of Fame is stored in `localStorage` under `quipwit_hof`.
