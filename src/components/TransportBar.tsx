import { useEffect, useRef, useState, type ReactNode } from 'react'
import { playExercise, stopPlayback, type PlaybackNote } from '../audio/player'

interface TransportBarProps {
  notes: PlaybackNote[]
  totalBeats: number
  exerciseKey: string
  bpm: number
  onBpmChange: (bpm: number) => void
  metronome: boolean
  onMetronomeChange: (value: boolean) => void
  loop: boolean
  onLoopChange: (value: boolean) => void
  speedTrainer: boolean
  onSpeedTrainerChange: (value: boolean) => void
  targetBpm: number
  onTargetBpmChange: (bpm: number) => void
  cycleBoundaries?: { beat: number; index: number }[]
  onCycle?: (index: number) => void
  onStopped?: () => void
}

function ToggleButton({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
  title?: string
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
        active
          ? 'border-brass/60 bg-brass/15 text-brass'
          : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
      }`}
    >
      {children}
    </button>
  )
}

export function TransportBar({
  notes,
  totalBeats,
  exerciseKey,
  bpm,
  onBpmChange,
  metronome,
  onMetronomeChange,
  loop,
  onLoopChange,
  speedTrainer,
  onSpeedTrainerChange,
  targetBpm,
  onTargetBpmChange,
  cycleBoundaries,
  onCycle,
  onStopped,
}: TransportBarProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const playingRef = useRef(false)

  const stop = () => {
    stopPlayback()
    playingRef.current = false
    setIsPlaying(false)
    onStopped?.()
  }

  useEffect(() => {
    return () => {
      stopPlayback()
    }
  }, [])

  useEffect(() => {
    stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseKey])

  const toggle = async () => {
    if (playingRef.current) {
      stop()
      return
    }
    const payload = notes.map((note) => ({
      midi: note.midi,
      beat: note.beat,
      durationBeats: note.durationBeats,
    }))
    playingRef.current = true
    setIsPlaying(true)
    try {
      await playExercise(payload, {
        bpm,
        loop,
        metronome,
        speedTrainer,
        targetBpm,
        totalBeats,
        cycles: cycleBoundaries,
        onCycle,
        onEnd: () => {
          playingRef.current = false
          setIsPlaying(false)
        },
      })
    } catch (error) {
      console.error(error)
      playingRef.current = false
      setIsPlaying(false)
    }
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-panel p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="flex min-w-28 items-center justify-center gap-2 rounded-lg bg-brass px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-[#efb871]"
        >
          <span aria-hidden>{isPlaying ? '■' : '▶'}</span>
          {isPlaying ? 'Stop' : 'Play'}
        </button>

        <ToggleButton
          active={metronome}
          onClick={() => onMetronomeChange(!metronome)}
          title="Click track"
        >
          Click
        </ToggleButton>
        <ToggleButton
          active={loop}
          onClick={() => onLoopChange(!loop)}
          title="Loop the exercise"
        >
          Loop
        </ToggleButton>
        <ToggleButton
          active={speedTrainer}
          onClick={() => onSpeedTrainerChange(!speedTrainer)}
          title="Increase tempo automatically"
        >
          Speed trainer
        </ToggleButton>

        <div className="ml-auto flex items-center gap-3">
          <label className="text-xs uppercase tracking-wide text-zinc-500" htmlFor="tempo">
            Tempo
          </label>
          <input
            id="tempo"
            type="range"
            min={40}
            max={220}
            step={1}
            value={bpm}
            onChange={(event) => onBpmChange(Number(event.target.value))}
            className="w-32 accent-[#e0a458] sm:w-44"
          />
          <input
            type="number"
            min={40}
            max={260}
            value={bpm}
            onChange={(event) => onBpmChange(Number(event.target.value))}
            className="w-16 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-right text-sm tabular-nums text-zinc-100 outline-none focus:border-brass/60"
          />
          <span className="text-xs text-zinc-500">BPM</span>
        </div>
      </div>

      {speedTrainer && (
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-zinc-800 pt-3 text-sm text-zinc-400">
          <span>Start at {bpm} BPM and add 4 BPM every 2 bars, up to</span>
          <input
            type="number"
            min={bpm}
            max={300}
            value={targetBpm}
            onChange={(event) => onTargetBpmChange(Number(event.target.value))}
            className="w-20 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-right text-sm tabular-nums text-zinc-100 outline-none focus:border-brass/60"
          />
          <span>BPM.</span>
        </div>
      )}
    </div>
  )
}
