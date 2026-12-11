import { useEffect, useMemo, useRef, useState } from 'react'
import FinalScreen from './components/FinalScreen.jsx'
import GameRound from './components/GameRound.jsx'
import GateScreen from './components/GateScreen.jsx'
import HallOfFame from './components/HallOfFame.jsx'
import ResultCard from './components/ResultCard.jsx'
import StartScreen from './components/StartScreen.jsx'
import { useLocalStorage, writeSession } from './hooks/useLocalStorage.js'
import { fetchPrompt, judgeAnswer, unlock } from './lib/api.js'
import { clearHof, deleteEntry, isSaved, loadHof, toggleSave } from './lib/hof.js'

function emptySession() {
  return {
    roundNumber: 0,
    wins: 0,
    losses: 0,
    ties: 0,
    streak: 0,
    history: [],
    allRounds: [],
    recentPrompts: [],
  }
}

function averageScore(rounds) {
  if (!rounds.length) return 0
  return rounds.reduce((acc, r) => acc + Number(r.score || 0), 0) / rounds.length
}

export default function App() {
  const [spice, setSpice] = useLocalStorage('quipwit_spice', 'pg13')
  const [roast, setRoast] = useLocalStorage('quipwit_roast', false)
  const [hof, setHof] = useState(() => loadHof())
  const [unlocked, setUnlocked] = useState(false)

  const [view, setView] = useState('start')
  const [hofFrom, setHofFrom] = useState('start')
  const [phase, setPhase] = useState('answer')
  const [session, setSession] = useState(emptySession)
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loadingGate, setLoadingGate] = useState(false)
  const [loadingStart, setLoadingStart] = useState(false)

  const nextPromptRef = useRef(null)
  const spiceAtPrefetchRef = useRef(spice)
  const lastActionRef = useRef('start')

  const avg = useMemo(() => averageScore(session.allRounds), [session.allRounds])
  const starred = result ? isSaved(hof, prompt, answer) : false

  const displayRound =
    view === 'game' ? (phase === 'result' ? session.roundNumber : session.roundNumber + 1) : session.roundNumber

  useEffect(() => {
    document.title = unlocked ? 'Quipwit' : ''
  }, [unlocked])

  function rememberPrompt(text, prev) {
    return [...prev, text].slice(-20)
  }

  async function loadPrompt(recentPrompts) {
    const data = await fetchPrompt({ spice, recentPrompts })
    if (!data?.prompt) throw new Error('No prompt returned')
    return data.prompt
  }

  function prefetchNext(recentPrompts) {
    spiceAtPrefetchRef.current = spice
    fetchPrompt({ spice, recentPrompts })
      .then((data) => {
        if (data?.prompt) nextPromptRef.current = data.prompt
      })
      .catch(() => {
        nextPromptRef.current = null
      })
  }

  async function takePrompt(recentPrompts) {
    const cached = nextPromptRef.current
    nextPromptRef.current = null
    if (cached && spiceAtPrefetchRef.current === spice) return cached
    return loadPrompt(recentPrompts)
  }

  async function handleUnlock(passcode) {
    writeSession('quipwit_passcode', passcode)
    setError('')
    setLoadingGate(true)
    try {
      await unlock()
      setUnlocked(true)
    } catch (err) {
      writeSession('quipwit_passcode', '')
      setError(err.message || 'That passcode isn’t right.')
    } finally {
      setLoadingGate(false)
    }
  }

  async function beginSession() {
    lastActionRef.current = 'start'
    setError('')
    setLoadingStart(true)
    try {
      const first = await loadPrompt([])
      setSession({ ...emptySession(), recentPrompts: [first] })
      setPrompt(first)
      setAnswer('')
      setResult(null)
      nextPromptRef.current = null
      setView('game')
      setPhase('answer')
    } catch (err) {
      setError(err.message || 'Could not start. Retry?')
    } finally {
      setLoadingStart(false)
    }
  }

  async function skipPrompt() {
    lastActionRef.current = 'skip'
    setError('')
    setPhase('loading-prompt')
    try {
      const next = await takePrompt(session.recentPrompts)
      setPrompt(next)
      setSession((s) => ({ ...s, recentPrompts: rememberPrompt(next, s.recentPrompts) }))
      setPhase('answer')
    } catch (err) {
      setError(err.message || 'Could not skip. Retry?')
      setPhase('answer')
    }
  }

  async function submitAnswer(text) {
    lastActionRef.current = 'judge'
    setError('')
    setAnswer(text)
    setPhase('judging')
    try {
      const judged = await judgeAnswer({
        prompt,
        answer: text,
        spice,
        roast,
        history: session.history,
      })
      const withMeta = { ...judged, roastUsed: roast, spiceUsed: spice }
      const recentPrompts = rememberPrompt(prompt, session.recentPrompts)
      setResult(withMeta)
      setSession((s) => {
        const round = { prompt, answer: text, score: judged.score, result: withMeta }
        const verdict = judged.verdict
        return {
          ...s,
          roundNumber: s.roundNumber + 1,
          wins: s.wins + (verdict === 'win' ? 1 : 0),
          losses: s.losses + (verdict === 'loss' ? 1 : 0),
          ties: s.ties + (verdict === 'tie' ? 1 : 0),
          streak: verdict === 'win' ? s.streak + 1 : 0,
          history: [...s.history, { prompt, answer: text, score: judged.score }].slice(-5),
          allRounds: [...s.allRounds, round],
          recentPrompts,
        }
      })
      setPhase('result')
      prefetchNext(recentPrompts)
    } catch (err) {
      setError(err.message || 'Judging failed. Retry?')
      setPhase('answer')
    }
  }

  async function nextRound() {
    lastActionRef.current = 'next'
    setError('')
    setPhase('loading-prompt')
    try {
      const next = await takePrompt(session.recentPrompts)
      setPrompt(next)
      setSession((s) => ({ ...s, recentPrompts: rememberPrompt(next, s.recentPrompts) }))
      setResult(null)
      setAnswer('')
      setPhase('answer')
    } catch (err) {
      setError(err.message || 'Could not load the next prompt. Retry?')
      setPhase('result')
    }
  }

  function retry() {
    if (lastActionRef.current === 'judge' && answer) submitAnswer(answer)
    else if (lastActionRef.current === 'skip') skipPrompt()
    else if (lastActionRef.current === 'next') nextRound()
    else beginSession()
  }

  function openHof() {
    setHofFrom(view)
    setView('hof')
  }

  function starPayload(payload) {
    setHof(toggleSave(hof, payload))
  }

  const best = useMemo(() => {
    if (!session.allRounds.length) return null
    return session.allRounds.reduce((a, b) => (a.score >= b.score ? a : b))
  }, [session.allRounds])

  const worst = useMemo(() => {
    if (!session.allRounds.length) return null
    return session.allRounds.reduce((a, b) => (a.score <= b.score ? a : b))
  }, [session.allRounds])

  const stats = {
    round: displayRound,
    wins: session.wins,
    losses: session.losses,
    ties: session.ties,
    avg: session.allRounds.length ? avg.toFixed(1) : '—',
    streak: session.streak,
  }

  if (!unlocked) {
    return <GateScreen onSubmit={handleUnlock} loading={loadingGate} error={error} />
  }

  return (
    <div className="flex min-h-svh flex-col">
      <main id="main" className="flex-1">
        {error && view === 'game' && phase === 'result' && (
          <div className="mx-auto max-w-2xl px-4 pt-4" role="alert">
            <div className="rounded-2xl bg-hot/15 px-4 py-3 text-sm font-bold ring-1 ring-hot/50">
              <p>{error}</p>
              <button type="button" onClick={retry} className="mt-2 font-semibold text-accent underline">
                Retry
              </button>
            </div>
          </div>
        )}

        {view === 'start' && (
          <StartScreen
            spice={spice}
            roast={roast}
            onSpice={setSpice}
            onRoast={setRoast}
            onStart={beginSession}
            onHof={openHof}
            loading={loadingStart}
            error={error}
            onRetry={beginSession}
          />
        )}

        {view === 'game' && phase !== 'result' && (
          <GameRound
            key={prompt || 'loading'}
            roundNumber={session.roundNumber}
            stats={stats}
            prompt={prompt}
            loadingPrompt={phase === 'loading-prompt'}
            judging={phase === 'judging'}
            onSubmit={submitAnswer}
            onSkip={skipPrompt}
            onEnd={() => setView('final')}
            onHof={openHof}
            error={error}
            onRetry={retry}
          />
        )}

        {view === 'game' && phase === 'result' && result && (
          <ResultCard
            roundNumber={session.roundNumber}
            stats={stats}
            prompt={prompt}
            answer={answer}
            result={result}
            roast={Boolean(result.roastUsed)}
            spice={spice}
            roastSetting={roast}
            onSpice={setSpice}
            onRoast={setRoast}
            starred={starred}
            onToggleStar={() =>
              starPayload({
                prompt,
                answer,
                score: result.score,
                claudeAnswers: result.claudeAnswers,
                feedback: result.feedback,
                spice: result.spiceUsed || spice,
                roast: result.roastUsed,
              })
            }
            onNext={nextRound}
            onEnd={() => setView('final')}
            onHof={openHof}
          />
        )}

        {view === 'final' && (
          <FinalScreen
            rounds={session.allRounds.length}
            wins={session.wins}
            losses={session.losses}
            ties={session.ties}
            average={avg}
            best={best}
            worst={worst}
            bestSaved={best ? isSaved(hof, best.prompt, best.answer) : true}
            onSaveBest={() => {
              if (!best || isSaved(hof, best.prompt, best.answer)) return
              starPayload({
                prompt: best.prompt,
                answer: best.answer,
                score: best.score,
                claudeAnswers: best.result?.claudeAnswers,
                feedback: best.result?.feedback,
                spice: best.result?.spiceUsed || spice,
                roast: best.result?.roastUsed,
              })
            }}
            onPlayAgain={() => {
              setSession(emptySession())
              setPrompt('')
              setAnswer('')
              setResult(null)
              setError('')
              nextPromptRef.current = null
              setView('start')
            }}
            onHof={openHof}
          />
        )}

        {view === 'hof' && (
          <HallOfFame
            entries={hof}
            onDelete={(id) => setHof(deleteEntry(hof, id))}
            onClear={() => setHof(clearHof())}
            onClose={() => setView(hofFrom)}
          />
        )}
      </main>
    </div>
  )
}
