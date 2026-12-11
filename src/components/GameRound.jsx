import { useEffect, useRef, useState } from 'react'

const MAX = 80

export default function GameRound({
  roundNumber,
  stats,
  prompt,
  loadingPrompt,
  judging,
  onSubmit,
  onSkip,
  onEnd,
  onHof,
  error,
  onRetry,
}) {
  const [answer, setAnswer] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (!loadingPrompt) inputRef.current?.focus()
  }, [prompt, loadingPrompt])

  function submit() {
    const trimmed = answer.trim()
    if (!trimmed || judging || loadingPrompt) return
    onSubmit(trimmed)
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  if (loadingPrompt) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 text-center">
        <p className="text-xl font-bold text-accent">Round {roundNumber + 1}</p>
        <LoadingLine label="Writing a prompt" />
      </div>
    )
  }

  if (judging) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-cream/55">Your answer</p>
        <p className="mt-2 text-2xl font-bold text-cream">“{answer.trim() || '…'}”</p>
        <LoadingLine label="Claude is judging" />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">Round {roundNumber + 1}</p>
      {stats && (
        <p className="mt-1 text-sm text-cream/50">
          {stats.wins}W {stats.losses}L {stats.ties}T · Avg {stats.avg} · Streak {stats.streak}
        </p>
      )}
      <h2 className="mt-3 text-2xl font-bold leading-snug text-cream sm:text-3xl">{prompt}</h2>

      <label className="mt-8 block">
        <span className="sr-only">Your answer, {MAX} characters max</span>
        <input
          ref={inputRef}
          type="text"
          maxLength={MAX}
          value={answer}
          onChange={(e) => setAnswer(e.target.value.slice(0, MAX))}
          onKeyDown={onKeyDown}
          placeholder="Type something funny…"
          className="min-h-14 w-full rounded-xl bg-card px-4 text-lg font-semibold text-cream ring-1 ring-line placeholder:text-cream/35"
        />
      </label>
      <div className="mt-2 flex items-center justify-between text-sm text-cream/55">
        <span>Enter to submit</span>
        <span className={answer.length >= MAX ? 'text-hot' : ''}>
          {answer.length}/{MAX}
        </span>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-hot/10 px-4 py-3 text-sm ring-1 ring-hot/40" role="alert">
          <p>{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="mt-2 font-semibold text-accent underline">
              Retry
            </button>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={submit}
          disabled={!answer.trim()}
          className="min-h-12 flex-1 rounded-xl bg-accent text-base font-bold text-ink disabled:opacity-40"
        >
          Submit
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="min-h-12 rounded-xl bg-card-2 px-5 font-semibold text-cream ring-1 ring-line"
        >
          Skip prompt
        </button>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onEnd}
          className="min-h-12 rounded-xl bg-hot px-5 text-base font-bold text-cream"
        >
          End session
        </button>
        <button type="button" onClick={onHof} className="text-sm font-semibold text-cream/50 hover:text-cream">
          Hall of Fame
        </button>
      </div>
    </div>
  )
}

function LoadingLine({ label }) {
  return (
    <p className="pulse-dots mt-8 text-base text-cream/70" aria-live="polite">
      {label}
      <span>.</span>
      <span>.</span>
      <span>.</span>
    </p>
  )
}
