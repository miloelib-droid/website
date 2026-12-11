import { useEffect, useRef } from 'react'
import RoastToggle from './RoastToggle.jsx'
import SpiceToggle from './SpiceToggle.jsx'

export default function ResultCard({
  roundNumber,
  stats,
  prompt,
  answer,
  result,
  roast,
  spice,
  roastSetting,
  onSpice,
  onRoast,
  starred,
  onToggleStar,
  onNext,
  onEnd,
  onHof,
}) {
  const scoreRef = useRef(null)

  useEffect(() => {
    const el = scoreRef.current
    if (!el) return
    const target = Number(result.score) || 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      el.textContent = target.toFixed(1)
      return
    }
    const start = performance.now()
    const duration = 900
    let frame
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      el.textContent = (Math.round(target * eased * 10) / 10).toFixed(1)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [result.score])

  const verdictCopy =
    result.verdict === 'win' ? 'You beat Claude' : result.verdict === 'tie' ? 'Dead even' : 'Claude takes it'

  const verdictColor =
    result.verdict === 'win' ? 'text-mint' : result.verdict === 'tie' ? 'text-accent' : 'text-hot'

  const breakdown = result.breakdown || {}

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-cream/55">Round {roundNumber} result</p>
      {stats && (
        <p className="mt-1 text-sm text-cream/50">
          {stats.wins}W {stats.losses}L {stats.ties}T · Avg {stats.avg} · Streak {stats.streak}
        </p>
      )}
      <p className="mt-2 text-lg text-cream/70">{prompt}</p>
      <p className="mt-1 text-xl font-bold text-cream">“{answer}”</p>

      <div
        className={`mt-6 rounded-2xl bg-card p-5 sm:p-6 ${
          roast ? 'ring-2 ring-warn' : 'ring-1 ring-line'
        } flip-in`}
        style={{ perspective: '1000px' }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-cream/55">Your score</p>
            <p ref={scoreRef} className="text-5xl font-extrabold tabular-nums text-accent" aria-live="polite">
              0.0
            </p>
          </div>
          <p className={`text-lg font-bold sm:text-xl ${verdictColor}`}>{verdictCopy}</p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {['surprise', 'brevity', 'specificity', 'commitment'].map((key) => (
            <div key={key} className="rounded-2xl bg-ink-2 px-3 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-cream/55">{key}</dt>
              <dd className="text-xl font-bold text-cream">{Number(breakdown[key] ?? 0).toFixed(1)}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-6 text-sm font-semibold text-cream/70">Claude’s answers</h3>
        <ul className="mt-3 space-y-2">
          {(result.claudeAnswers || []).map((line, i) => (
            <li
              key={`${line}-${i}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-ink-2 px-4 py-3"
            >
              <span className="font-bold text-cream">{line}</span>
              <span className="shrink-0 font-bold tabular-nums text-accent">
                {Number(result.claudeAnswerScores?.[i] ?? 0).toFixed(1)}
              </span>
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-sm font-semibold text-cream/70">Feedback</h3>
        <p className="mt-2 text-base font-semibold leading-relaxed text-cream/90">{result.feedback}</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onToggleStar}
          aria-pressed={starred}
          className={`min-h-12 rounded-xl px-5 font-bold ring-1 ${
            starred ? 'bg-accent text-ink ring-accent' : 'bg-card text-cream ring-line'
          }`}
        >
          {starred ? 'Saved to Hall of Fame' : 'Save to Hall of Fame'}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="min-h-12 flex-1 rounded-xl bg-accent text-base font-bold text-ink"
        >
          Next round
        </button>
      </div>

      <div className="mt-8 space-y-4">
        <SpiceToggle value={spice} onChange={onSpice} compact />
        <RoastToggle value={roastSetting} onChange={onRoast} compact />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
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
