import { useEffect, useRef, useState } from 'react'

export default function GateScreen({ onSubmit, loading, error }) {
  const [passcode, setPasscode] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit(e) {
    e.preventDefault()
    const value = passcode.trim()
    if (!value || loading) return
    onSubmit(value)
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-xs space-y-3">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-cream/70">Password</span>
          <input
            ref={inputRef}
            type="password"
            autoComplete="off"
            autoFocus
            required
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            className="min-h-12 w-full rounded-xl border-0 bg-card px-4 text-cream ring-1 ring-line"
          />
        </label>
        {error && (
          <p className="text-sm text-hot" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || !passcode.trim()}
          className="min-h-11 w-full rounded-xl bg-card text-sm font-semibold text-cream ring-1 ring-line disabled:opacity-40"
        >
          {loading ? '…' : 'Enter'}
        </button>
      </form>
    </main>
  )
}
