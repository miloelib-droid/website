export default function RoastToggle({ value, onChange, compact = false }) {
  return (
    <div className={compact ? '' : 'w-full'}>
      {!compact && <p className="mb-2 text-sm font-semibold text-cream/70">Roast mode</p>}
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label="Roast mode"
        onClick={() => onChange(!value)}
        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 ring-1 transition ${
          value ? 'bg-hot/15 ring-hot/60 text-cream' : 'bg-ink-2 ring-line text-cream/80 hover:bg-card-2'
        }`}
      >
        <span className="font-semibold">Roast {value ? 'on' : 'off'}</span>
        <span
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? 'bg-hot' : 'bg-line'}`}
          aria-hidden="true"
        >
          <span
            className="absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow"
            style={{ left: value ? '1.35rem' : '0.15rem' }}
          />
        </span>
      </button>
      {!compact && (
        <p className="mt-2 text-sm text-cream/55">
          {value
            ? 'Harsher scores and sharper feedback, still with one useful tip.'
            : 'Honest, constructive notes with a tip to improve.'}
        </p>
      )}
    </div>
  )
}
