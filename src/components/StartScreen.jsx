import RoastToggle from './RoastToggle.jsx'
import SpiceToggle from './SpiceToggle.jsx'

export default function StartScreen({ spice, roast, onSpice, onRoast, onStart, onHof, loading, error, onRetry }) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col px-4 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight text-cream sm:text-5xl">Quipwit</h1>
      <p className="mt-3 max-w-md text-base text-cream/70">
        Write a funny answer. Claude judges it, writes two of its own, and tells you if you won.
      </p>

      <div className="mt-8 w-full space-y-5 rounded-2xl bg-card p-5 ring-1 ring-line sm:p-6">
        <SpiceToggle value={spice} onChange={onSpice} />
        <RoastToggle value={roast} onChange={onRoast} />

        {error && (
          <div className="rounded-xl bg-hot/10 px-4 py-3 text-sm text-cream ring-1 ring-hot/40" role="alert">
            <p>{error}</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className="mt-2 font-semibold text-accent underline">
                Retry
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onStart}
          disabled={loading}
          className="min-h-12 w-full rounded-xl bg-accent text-base font-bold text-ink disabled:opacity-50"
        >
          {loading ? 'Starting…' : 'Start playing'}
        </button>
      </div>

      <button
        type="button"
        onClick={onHof}
        className="mt-6 self-start text-sm font-semibold text-cream/55 underline-offset-2 hover:text-cream hover:underline"
      >
        Hall of Fame
      </button>
    </div>
  )
}
