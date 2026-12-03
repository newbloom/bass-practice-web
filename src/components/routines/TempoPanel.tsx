import { useEffect, useState } from 'react'
import { playExercise, stopPlayback } from '../../audio/player'
import { ROUTINES } from '../../routines/data'
import { nextTempo, previousTempo } from '../../routines/rotation'
import { DEFAULT_ROUTINE_TEMPO, useRoutineStore } from '../../routines/store'

interface TempoPanelProps {
  focus: string
  label: string
}

export function TempoPanel({ focus, label }: TempoPanelProps) {
  const bpm = useRoutineStore((state) => state.tempo[focus] ?? DEFAULT_ROUTINE_TEMPO)
  const passes = useRoutineStore((state) => state.passes[focus] ?? 0)
  const setTempo = useRoutineStore((state) => state.setTempo)
  const recordPass = useRoutineStore((state) => state.recordPass)
  const promote = useRoutineStore((state) => state.promote)
  const resetPasses = useRoutineStore((state) => state.resetPasses)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => () => stopPlayback(), [])

  const play = async () => {
    setError(null)
    try {
      if (playing) {
        stopPlayback()
        setPlaying(false)
        return
      }
      await playExercise([], {
        bpm,
        loop: true,
        metronome: true,
        speedTrainer: false,
        targetBpm: bpm,
        totalBeats: 4,
      })
      setPlaying(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not start audio')
      setPlaying(false)
    }
  }

  const adjust = (delta: number) => {
    const next = Math.min(200, Math.max(40, bpm + delta))
    setTempo(focus, next)
    if (playing) {
      stopPlayback()
      setPlaying(false)
    }
  }

  const up = nextTempo(bpm)
  const down = previousTempo(bpm)
  const ready = passes >= 3

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-panel p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Tempo</p>
          <p className="font-mono text-2xl font-semibold text-zinc-100">
            {bpm} <span className="text-sm text-zinc-500">BPM</span>
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => adjust(-4)}
            className="rounded-md border border-zinc-700 px-2.5 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
            aria-label="Decrease tempo"
          >
            −4
          </button>
          <button
            type="button"
            onClick={() => adjust(4)}
            className="rounded-md border border-zinc-700 px-2.5 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
            aria-label="Increase tempo"
          >
            +4
          </button>
          <button
            type="button"
            onClick={play}
            className="rounded-md bg-brass px-3 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-brass-dim"
          >
            {playing ? 'Stop' : 'Click'}
          </button>
        </div>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-zinc-500">Clean passes</span>
          <span className="font-mono text-zinc-100">{passes}/3</span>
          <button
            type="button"
            onClick={() => recordPass(focus, label)}
            className="rounded-md border border-brass/40 bg-brass/10 px-2.5 py-1.5 text-xs font-medium text-brass hover:bg-brass/20"
          >
            Log clean pass
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          disabled={!ready || up === null}
          onClick={() => promote(focus, label)}
          className="rounded-md border border-zinc-700 px-2.5 py-1.5 text-zinc-300 disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:border-zinc-500"
        >
          {up === null ? 'Top of ladder' : `Move up to ${up}`}
        </button>
        <button
          type="button"
          onClick={() => resetPasses(focus)}
          className="rounded-md border border-zinc-800 px-2.5 py-1.5 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
        >
          Reset passes
        </button>
        {down !== null && <span className="text-zinc-600">Drop back to {down} if uneven</span>}
        <span className="text-zinc-600">
          Ladder: {ROUTINES.tempoLadder[0]}–{ROUTINES.tempoLadder[ROUTINES.tempoLadder.length - 1]}
        </span>
      </div>
      {!ready && (
        <p className="mt-2 text-xs text-zinc-600">
          {ROUTINES.tempoRule}
        </p>
      )}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  )
}
