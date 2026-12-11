import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

const SPICE_LABEL = {
  family: 'Family',
  pg13: 'PG-13',
  cah: 'Adult',
}

export default function HallOfFame({ entries, onDelete, onClear, onClose, onCopy }) {
  const [spiceFilter, setSpiceFilter] = useState('all')
  const [sort, setSort] = useState('date')
  const [confirmClear, setConfirmClear] = useState(false)
  const [copiedId, setCopiedId] = useState(null)

  const list = useMemo(() => {
    let rows = spiceFilter === 'all' ? entries : entries.filter((e) => e.spice === spiceFilter)
    rows = [...rows]
    if (sort === 'score') {
      rows.sort((a, b) => (b.score || 0) - (a.score || 0))
    } else {
      rows.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)))
    }
    return rows
  }, [entries, spiceFilter, sort])

  function exportJson() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'quipwit-hall-of-fame.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function copyEntry(entry) {
    const text = `${entry.prompt} ${entry.answer}`
    const fallback = () => {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(fallback)
    } else {
      fallback()
    }
    setCopiedId(entry.id)
    window.setTimeout(() => setCopiedId(null), 1200)
    onCopy?.(entry)
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-cream">Hall of Fame</h2>
          <p className="mt-1 text-sm font-bold text-cream/60">{entries.length} saved {entries.length === 1 ? 'bit' : 'bits'}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-10 rounded-lg bg-card px-4 font-semibold ring-1 ring-line"
        >
          Close
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm font-bold">
          <span className="mb-1 block text-cream/60">Spice</span>
          <select
            value={spiceFilter}
            onChange={(e) => setSpiceFilter(e.target.value)}
            className="min-h-11 w-full rounded-xl bg-card px-3 text-cream ring-1 ring-line"
          >
            <option value="all">All</option>
            <option value="family">Family</option>
            <option value="pg13">PG-13</option>
            <option value="cah">Adult</option>
          </select>
        </label>
        <label className="flex-1 text-sm font-bold">
          <span className="mb-1 block text-cream/60">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-11 w-full rounded-xl bg-card px-3 text-cream ring-1 ring-line"
          >
            <option value="date">Date</option>
            <option value="score">Score</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={exportJson}
          className="min-h-10 rounded-lg bg-card px-4 font-semibold ring-1 ring-line"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          disabled={!entries.length}
          className="min-h-10 rounded-lg bg-hot/15 px-4 font-semibold text-cream ring-1 ring-hot/40 disabled:opacity-40"
        >
          Clear all
        </button>
      </div>

      <ul className="mt-6 space-y-3">
        {list.length === 0 && (
          <li className="rounded-3xl bg-card px-5 py-8 text-center font-bold text-cream/60 ring-1 ring-line">
            {entries.length && spiceFilter !== 'all'
              ? 'Nothing in this spice filter.'
              : 'No saved answers yet.'}
          </li>
        )}
        {list.map((entry) => (
          <li key={entry.id} className="rounded-3xl bg-card p-5 ring-1 ring-line">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cream/55">
              <span className="text-accent">{Number(entry.score).toFixed(1)}</span>
              <span>{SPICE_LABEL[entry.spice] || entry.spice}</span>
              {entry.roast ? <span>Roast</span> : null}
              <span>{entry.savedAt ? new Date(entry.savedAt).toLocaleDateString() : ''}</span>
            </div>
            <p className="mt-2 font-bold text-cream/70">{entry.prompt}</p>
            <p className="mt-1 text-lg font-bold text-cream">“{entry.answer}”</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyEntry(entry)}
                className="min-h-10 rounded-lg bg-ink-2 px-4 font-semibold ring-1 ring-line"
              >
                {copiedId === entry.id ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => onDelete(entry.id)}
                className="min-h-10 rounded-lg px-4 font-semibold text-hot ring-1 ring-hot/40"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {confirmClear &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/85 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setConfirmClear(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setConfirmClear(false)
            }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-card p-6 shadow-2xl ring-1 ring-line">
              <h3 id="clear-title" className="text-xl font-bold text-cream">
                Clear Hall of Fame?
              </h3>
              <p className="mt-2 font-semibold text-cream/75">
                This deletes every starred answer on this device. You can’t undo it.
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmClear(false)}
                  className="min-h-11 flex-1 rounded-xl bg-ink-2 font-semibold ring-1 ring-line"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClear()
                    setConfirmClear(false)
                  }}
                  className="min-h-11 flex-1 rounded-xl bg-hot font-semibold text-cream"
                >
                  Clear all
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
