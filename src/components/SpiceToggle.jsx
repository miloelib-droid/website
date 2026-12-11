const OPTIONS = [
  { id: 'family', label: 'Family', hint: 'Clean and silly' },
  { id: 'pg13', label: 'PG-13', hint: 'Mild innuendo' },
  { id: 'cah', label: 'Adult', hint: 'Dark and crude' },
]

export default function SpiceToggle({ value, onChange, compact = false }) {
  return (
    <fieldset className={compact ? '' : 'w-full'}>
      <legend
        className={`mb-2 font-semibold text-cream ${compact ? 'sr-only' : 'text-sm text-cream/70'}`}
      >
        Spice level
      </legend>
      <div
        role="radiogroup"
        aria-label="Spice level"
        className="grid grid-cols-3 gap-1 rounded-xl bg-ink-2 p-1 ring-1 ring-line"
      >
        {OPTIONS.map((opt) => {
          const active = value === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.id)}
              className={`rounded-lg px-2 py-2 text-center transition ${
                active ? 'bg-accent text-ink' : 'text-cream/80 hover:bg-card-2'
              } ${compact ? 'min-h-10' : 'min-h-12'}`}
            >
              <span className={`block font-bold leading-tight ${compact ? 'text-xs' : 'text-sm'}`}>
                {opt.label}
              </span>
              {!compact && (
                <span className="mt-0.5 hidden text-[11px] opacity-70 sm:block">{opt.hint}</span>
              )}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
