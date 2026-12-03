import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ALL_POSITIONS, PAIRS, ROUTINES } from '../../routines/data'
import { DEFAULT_ROUTINE_TEMPO, useRoutineStore } from '../../routines/store'

export function Progress() {
  const tempo = useRoutineStore((state) => state.tempo)
  const passes = useRoutineStore((state) => state.passes)
  const history = useRoutineStore((state) => state.history)
  const startedAt = useRoutineStore((state) => state.startedAt)
  const clearHistory = useRoutineStore((state) => state.clearHistory)
  const replaceState = useRoutineStore((state) => state.replaceState)
  const fileRef = useRef<HTMLInputElement>(null)

  const tracked = [
    ...ALL_POSITIONS.map((position) => ({
      id: position.id,
      label: position.shortName,
      href: `/positions/${position.id}`,
    })),
    ...PAIRS.map((pair) => ({
      id: pair.id,
      label: pair.name,
      href: `/pairs/${pair.id}`,
    })),
  ].filter((focus) => tempo[focus.id] !== undefined || passes[focus.id] !== undefined)

  const exportProgress = () => {
    const state = useRoutineStore.getState()
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      startedAt: state.startedAt,
      tempo: state.tempo,
      passes: state.passes,
      history: state.history,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bass-routines-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importProgress = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as {
        startedAt?: string | null
        tempo?: Record<string, number>
        passes?: Record<string, number>
        history?: typeof history
      }
      replaceState({
        startedAt: parsed.startedAt ?? null,
        tempo: parsed.tempo ?? {},
        passes: parsed.passes ?? {},
        history: parsed.history ?? [],
      })
    } catch {
      window.alert('Could not read that progress file.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50">Progress</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Tempo ladders and clean passes. {startedAt ? `Rotation started ${startedAt}.` : 'Rotation not started.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <button
            type="button"
            onClick={exportProgress}
            className="rounded-md border border-zinc-700 px-3 py-1.5 text-zinc-300 hover:border-zinc-500"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-md border border-zinc-700 px-3 py-1.5 text-zinc-300 hover:border-zinc-500"
          >
            Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importProgress(file)
              event.target.value = ''
            }}
          />
          <Link
            to="/print"
            className="rounded-md bg-brass px-3 py-1.5 font-semibold text-zinc-950 hover:bg-brass-dim"
          >
            Print pack
          </Link>
        </div>
      </header>

      <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
          Tempo ladders
        </h2>
        <p className="mt-1 text-xs text-zinc-500">{ROUTINES.tempoRule}</p>
        {tracked.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            No tempos logged yet. Open a position, pair or fill and log a clean pass.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-800/70">
            {tracked.map((focus) => {
              const bpm = tempo[focus.id] ?? DEFAULT_ROUTINE_TEMPO
              const clean = passes[focus.id] ?? 0
              const rung = ROUTINES.tempoLadder.indexOf(bpm)
              return (
                <li key={focus.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <Link to={focus.href} className="text-sm text-zinc-200 hover:text-brass">
                    {focus.label}
                  </Link>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-zinc-300">{bpm} BPM</span>
                    <span className="text-xs text-zinc-500">
                      rung {rung === -1 ? '—' : rung + 1}/{ROUTINES.tempoLadder.length}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] ${
                        clean >= 3
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : 'bg-zinc-900 text-zinc-400'
                      }`}
                    >
                      {clean}/3 passes
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
            History
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear the practice history?')) clearHistory()
              }}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">No passes recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-800/70 text-sm">
            {history.slice(0, 40).map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-zinc-300">{entry.label}</span>
                <span className="font-mono text-xs text-zinc-500">
                  {entry.date} · {entry.bpm} BPM
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
