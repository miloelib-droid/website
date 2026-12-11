function formatRecord(wins, losses, ties) {
  return `${wins}–${losses}–${ties}`
}

export default function FinalScreen({
  rounds,
  wins,
  losses,
  ties,
  average,
  best,
  worst,
  bestSaved,
  onSaveBest,
  onPlayAgain,
  onHof,
}) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-cream/55">That’s a wrap</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">Session recap</h2>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Stat label="Rounds" value={rounds} />
        <Stat label="vs Claude" value={formatRecord(wins, losses, ties)} />
        <Stat label="Average" value={rounds ? average.toFixed(1) : '—'} />
        <Stat label="Record" value={wins > losses ? 'Winning' : wins < losses ? 'Losing' : 'Tied'} />
      </div>

      {best && (
        <div className="mt-6 rounded-2xl bg-card p-5 ring-1 ring-line">
          <p className="text-xs font-semibold uppercase tracking-wide text-mint">
            Best answer · {best.score.toFixed(1)}
          </p>
          <p className="mt-2 text-cream/70">{best.prompt}</p>
          <p className="mt-1 text-xl font-bold text-cream">“{best.answer}”</p>
          {!bestSaved && (
            <button
              type="button"
              onClick={onSaveBest}
              className="mt-4 min-h-11 w-full rounded-xl bg-accent font-bold text-ink"
            >
              Save your best answer of this session
            </button>
          )}
        </div>
      )}

      {worst && worst !== best && (
        <div className="mt-4 rounded-2xl bg-card p-5 ring-1 ring-line">
          <p className="text-xs font-semibold uppercase tracking-wide text-hot">
            Toughest score · {worst.score.toFixed(1)}
          </p>
          <p className="mt-2 text-cream/70">{worst.prompt}</p>
          <p className="mt-1 text-lg font-bold text-cream">“{worst.answer}”</p>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-12 rounded-xl bg-accent text-base font-bold text-ink"
        >
          Play again
        </button>
        <button
          type="button"
          onClick={onHof}
          className="min-h-11 rounded-xl bg-card font-semibold text-cream ring-1 ring-line"
        >
          Hall of Fame
        </button>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-card px-4 py-4 ring-1 ring-line">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-cream/55">{label}</p>
      <p className="mt-1 text-2xl font-bold text-accent">{value}</p>
    </div>
  )
}
