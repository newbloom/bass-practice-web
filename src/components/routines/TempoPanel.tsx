import { useState, type ReactNode } from 'react'
import { TransportBar } from '../TransportBar'
import type { PlaybackNote } from '../../audio/player'
import { ROUTINES } from '../../routines/data'
import { nextTempo, previousTempo } from '../../routines/rotation'
import { DEFAULT_ROUTINE_TEMPO, useRoutineStore } from '../../routines/store'

interface TempoPanelProps {
  focus: string
  label: string
  notes?: PlaybackNote[]
  totalBeats?: number
  boundaries?: { beat: number; index: number }[]
  onActiveIndex?: (index: number) => void
  onStopped?: () => void
  children?: ReactNode
}

export function TempoPanel({
  focus,
  label,
  notes = [],
  totalBeats = 4,
  boundaries,
  onActiveIndex,
  onStopped,
  children,
}: TempoPanelProps) {
  const bpm = useRoutineStore((state) => state.tempo[focus] ?? DEFAULT_ROUTINE_TEMPO)
  const passes = useRoutineStore((state) => state.passes[focus] ?? 0)
  const setTempo = useRoutineStore((state) => state.setTempo)
  const recordPass = useRoutineStore((state) => state.recordPass)
  const promote = useRoutineStore((state) => state.promote)
  const resetPasses = useRoutineStore((state) => state.resetPasses)
  const [metronome, setMetronome] = useState(true)
  const [loop, setLoop] = useState(false)
  const [speedTrainer, setSpeedTrainer] = useState(false)
  const [targetBpm, setTargetBpm] = useState(120)

  const up = nextTempo(bpm)
  const down = previousTempo(bpm)
  const ready = passes >= 3

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-panel p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Play along</p>
          <p className="text-sm text-zinc-300">
            {label} · <span className="font-mono text-zinc-100">{bpm} BPM</span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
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

      <TransportBar
        notes={notes}
        totalBeats={totalBeats}
        exerciseKey={focus}
        bpm={bpm}
        onBpmChange={(value) =>
          setTempo(focus, Math.min(260, Math.max(40, Math.round(value) || 40)))
        }
        metronome={metronome}
        onMetronomeChange={setMetronome}
        loop={loop}
        onLoopChange={setLoop}
        speedTrainer={speedTrainer}
        onSpeedTrainerChange={setSpeedTrainer}
        targetBpm={targetBpm}
        onTargetBpmChange={setTargetBpm}
        cycleBoundaries={boundaries}
        onCycle={onActiveIndex}
        onStopped={onStopped}
      />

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
      {!ready && <p className="mt-2 text-xs text-zinc-600">{ROUTINES.tempoRule}</p>}
      {children}
    </div>
  )
}
