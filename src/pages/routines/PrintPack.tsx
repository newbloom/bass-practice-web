import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { NoteBlock } from '../../components/routines/NoteBlock'
import { getInstrument } from '../../fretboard/instrument'
import { fillEvents, positionEvents, totalBars } from '../../routines/build'
import {
  ALL_POSITIONS,
  ROUTINES,
  focusLabel,
  getFill,
  getPair,
  getPosition,
  getProgression,
} from '../../routines/data'
import { fillWeek, todayEntry } from '../../routines/rotation'
import { useRoutineStore } from '../../routines/store'
import { useAppStore } from '../../state/store'

const positionMap = new Map(ALL_POSITIONS.map((position) => [position.id, position]))

export function PrintPack() {
  const startedAt = useRoutineStore((state) => state.startedAt)
  const entry = todayEntry(startedAt)
  const week = fillWeek(startedAt)
  const instrumentId = useAppStore((state) => state.settings.instrumentId)
  const instrument = getInstrument(instrumentId)

  const blocks = entry.type === 'position' ? ROUTINES.session.blocks : ROUTINES.session.pairBlocks
  const detail = entry.type === 'position' ? getPosition(entry.focus) : getPair(entry.focus)
  const progression = getProgression(entry.fillProgression)
  const fill = progression ? getFill(progression.fills[0]) : undefined

  const shapeEvents = useMemo(() => {
    const position = getPosition(entry.focus)
    return position ? positionEvents(position, instrument, 'asc') : []
  }, [entry.focus, instrument])

  const fillResult = useMemo(() => {
    if (!fill || !progression) return null
    const key = progression.keys.find((candidate) => candidate.key === fill.key) ?? progression.keys[0]
    return fillEvents(fill, progression, key.key, positionMap, instrument)
  }, [fill, progression, instrument])

  const position = getPosition(entry.focus)
  const fillPosition = fill ? getPosition(fill.startPosition) : undefined

  return (
    <div className="flex flex-col gap-6">
      <header className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50">Print pack</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Today's session, shape and fill on one sheet.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-brass px-3 py-1.5 text-sm font-semibold text-zinc-950"
          >
            Print
          </button>
          <Link
            to="/progress"
            className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300"
          >
            ← Progress
          </Link>
        </div>
      </header>

      <article className="print-plain flex flex-col gap-5 rounded-xl border border-zinc-800/80 bg-panel p-6">
        <header className="border-b border-zinc-800 pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-brass">
            Bass routines · week {week} · day {entry.day}
          </p>
          <h2 className="mt-1 text-2xl font-semibold">{focusLabel(entry)}</h2>
          <p className="text-sm text-zinc-500">{instrument.name}</p>
        </header>

        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Session</h3>
          <ol className="mt-2 space-y-1 text-sm">
            {blocks.map((block) => (
              <li key={block.name} className="flex gap-2">
                <span className="w-8 shrink-0 font-mono text-xs text-zinc-500">{block.minutes}m</span>
                <span>
                  <span className="font-medium">{block.name}</span>
                  <span className="text-zinc-500"> — {block.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {position && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
              {position.name}
            </h3>
            <p className="text-xs text-zinc-500">{detail && 'character' in detail ? detail.character : ''}</p>
            <div className="mt-2">
              <NoteBlock
                events={shapeEvents}
                windowStart={position.box[0]}
                windowEnd={position.box[1]}
                totalBeats={shapeEvents.length * 0.5}
                bars={totalBars(shapeEvents)}
              />
            </div>
          </section>
        )}

        {fill && fillResult && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
              Fill of the week · {progression?.name} · {fill.name}
            </h3>
            <p className="text-xs text-zinc-500">
              Start {fillPosition?.shortName ?? fill.startPosition} · target {fill.target} ·{' '}
              {fill.description}
            </p>
            <div className="mt-2">
              <NoteBlock
                events={fillResult.events}
                windowStart={fillPosition?.box[0] ?? 0}
                windowEnd={fillPosition?.box[1] ?? instrument.frets}
                totalBeats={fillResult.totalBeats}
                bars={fillResult.bars}
              />
            </div>
          </section>
        )}

        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Tempo rule
          </h3>
          <p className="mt-1 text-sm text-zinc-500">{ROUTINES.tempoRule}</p>
        </section>
      </article>
    </div>
  )
}
