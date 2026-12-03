import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TempoPanel } from '../../components/routines/TempoPanel'
import {
  ROUTINES,
  focusHref,
  focusLabel,
  getProgression,
} from '../../routines/data'
import { rotationDay, todayEntry, todayIso } from '../../routines/rotation'
import { useRoutineStore } from '../../routines/store'

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export function Routine() {
  const startedAt = useRoutineStore((state) => state.startedAt)
  const startRotation = useRoutineStore((state) => state.startRotation)
  const resetRotation = useRoutineStore((state) => state.resetRotation)
  const day = rotationDay(startedAt)
  const entry = todayEntry(startedAt)
  const blocks = useMemo(
    () => (entry.type === 'position' ? ROUTINES.session.blocks : ROUTINES.session.pairBlocks),
    [entry.type],
  )
  const totalMinutes = blocks.reduce((sum, block) => sum + block.minutes, 0)
  const progression = getProgression(entry.fillProgression)

  const [blockIndex, setBlockIndex] = useState(0)
  const [remaining, setRemaining] = useState((blocks[0]?.minutes ?? 0) * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    setBlockIndex(0)
    setRemaining((blocks[0]?.minutes ?? 0) * 60)
    setRunning(false)
  }, [day, blocks])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (remaining > 0) return
    if (blockIndex < blocks.length - 1) {
      const next = blockIndex + 1
      setBlockIndex(next)
      setRemaining(blocks[next].minutes * 60)
    } else {
      setRunning(false)
    }
  }, [remaining, blockIndex, blocks])

  const active = blocks[blockIndex]
  const progress = active ? 1 - remaining / (active.minutes * 60) : 0
  const elapsedMinutes = blocks
    .slice(0, blockIndex)
    .reduce((sum, block) => sum + block.minutes, 0)

  const jump = (index: number) => {
    setBlockIndex(index)
    setRemaining(blocks[index].minutes * 60)
    setRunning(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass">
            Day {day} of {ROUTINES.cycle.length}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-50">Session runner</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {focusLabel(entry)} · {totalMinutes} minutes · fill {progression?.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={focusHref(entry)}
            className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
          >
            Open focus
          </Link>
          {progress > 0 && (
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                jump(0)
              }}
              className="rounded-md border border-zinc-800 px-3 py-1.5 text-sm text-zinc-500 hover:border-zinc-700"
            >
              Restart
            </button>
          )}
        </div>
      </header>

      <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              Block {blockIndex + 1} of {blocks.length}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-zinc-100">{active?.name}</h2>
            <p className="text-sm text-zinc-400">{active?.detail}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-4xl font-semibold text-zinc-50">{formatTime(remaining)}</p>
            <p className="text-xs text-zinc-500">
              {Math.round((elapsedMinutes + (active?.minutes ?? 0) - remaining / 60) * 10) / 10}{' '}
              / {totalMinutes} min
            </p>
          </div>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-900">
          <div
            className="h-full rounded-full bg-brass transition-[width]"
            style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRunning((value) => !value)}
            className="rounded-lg bg-brass px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-brass-dim"
          >
            {running ? 'Pause' : remaining === 0 ? 'Block done' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => setRemaining((value) => Math.max(0, value - 60))}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-zinc-500"
          >
            −1 min
          </button>
          <button
            type="button"
            onClick={() => setRemaining((value) => value + 60)}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-zinc-500"
          >
            +1 min
          </button>
          <button
            type="button"
            onClick={() => jump(Math.min(blocks.length - 1, blockIndex + 1))}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-zinc-500"
          >
            Next block →
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Blocks</h2>
          <ol className="mt-2 divide-y divide-zinc-800/70">
            {blocks.map((block, index) => (
              <li key={block.name}>
                <button
                  type="button"
                  onClick={() => jump(index)}
                  className={`flex w-full items-center gap-3 py-2 text-left text-sm ${
                    index === blockIndex ? 'text-brass' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className="w-6 font-mono text-xs text-zinc-600">{index + 1}</span>
                  <span className="flex-1">{block.name}</span>
                  <span className="font-mono text-xs text-zinc-600">{block.minutes}m</span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col gap-4">
          <TempoPanel focus={entry.focus} label={focusLabel(entry)} />
          <section className="rounded-xl border border-zinc-800/80 bg-panel p-5 text-sm text-zinc-400">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
              Time notes
            </h2>
            <p className="mt-2">{ROUTINES.session.shortSession}</p>
            <p className="mt-2">{ROUTINES.session.longSession}</p>
          </section>
        </div>
      </div>

      <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
            Ten-day rotation
          </h2>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{startedAt ? `Started ${startedAt}` : 'Not started'}</span>
            {startedAt ? (
              <button
                type="button"
                onClick={() => resetRotation()}
                className="rounded border border-zinc-800 px-2 py-1 hover:border-zinc-700 hover:text-zinc-300"
              >
                Reset
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startRotation(todayIso())}
                className="rounded bg-brass px-2 py-1 font-semibold text-zinc-950"
              >
                Start today
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {ROUTINES.cycle.map((item) => (
            <Link
              key={item.day}
              to={focusHref(item)}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                item.day === day
                  ? 'border-brass/50 bg-brass/10 text-brass'
                  : 'border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              <span className="mr-2 font-mono text-xs text-zinc-600">{item.day}</span>
              {focusLabel(item)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
