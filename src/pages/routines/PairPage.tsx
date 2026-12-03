import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { NoteBlock } from '../../components/routines/NoteBlock'
import { TempoPanel } from '../../components/routines/TempoPanel'
import { getInstrument } from '../../fretboard/instrument'
import { eventsToBands, pairEvents, totalBars } from '../../routines/build'
import { buildMapForContent } from '../../exercises/scaleMap'
import { getContent } from '../../theory/content'
import { getPair, getPosition } from '../../routines/data'
import type { PairDirection } from '../../routines/types'
import { useAppStore } from '../../state/store'
import { NotFoundInline } from './NotFoundInline'

export function PairPage() {
  const { id = '' } = useParams()
  const pair = getPair(id)
  const lower = pair ? getPosition(pair.lower) : undefined
  const upper = pair ? getPosition(pair.upper) : undefined
  const instrumentId = useAppStore((state) => state.settings.instrumentId)
  const instrument = getInstrument(instrumentId)
  const [direction, setDirection] = useState<PairDirection>('up-down')
  const [activeSegment, setActiveSegment] = useState(0)

  const events = useMemo(() => {
    if (!pair || !lower || !upper) return []
    return pairEvents(pair, lower, upper, instrument, direction)
  }, [pair, lower, upper, instrument, direction])

  const map = useMemo(
    () => buildMapForContent('C', getContent('major'), instrument),
    [instrument],
  )

  const playbackNotes = useMemo(
    () =>
      events.map((event) => ({
        midi: event.midi,
        beat: event.beat,
        durationBeats: event.durationBeats,
      })),
    [events],
  )

  const shiftBeat = useMemo(() => {
    const firstUpper = events.find((event) => event.segmentIndex === 1)
    return firstUpper ? firstUpper.beat : undefined
  }, [events])

  useEffect(() => {
    setActiveSegment(0)
  }, [direction, pair?.id, instrument.id])

  if (!pair || !lower || !upper) return <NotFoundInline label="Pair" />

  const bands = eventsToBands(events, lower, upper)

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass">Adjacent pair</p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-50">{pair.name}</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">{pair.description}</p>
        </div>
        <div className="flex rounded-lg border border-zinc-800 bg-panel p-0.5 text-sm">
          {(
            [
              ['up-down', 'Up / Down'],
              ['down-up', 'Down / Up'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDirection(value)}
              className={`rounded-md px-3 py-1.5 ${
                direction === value
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="rounded-lg border border-brass/30 bg-brass/10 px-4 py-3 text-sm text-brass">
        Shift at <span className="font-semibold">{pair.pivotUp}</span>. {pair.shiftNote}
      </div>

      <NoteBlock
        events={events}
        windowStart={0}
        windowEnd={instrument.frets}
        totalBeats={events.length * 0.5}
        bars={totalBars(events)}
        bands={bands}
        activeSegment={activeSegment}
        mapNotes={map}
        caption={
          direction === 'up-down'
            ? `${lower.shortName} ascending, then ${upper.shortName} descending.`
            : `${lower.shortName} descending, then ${upper.shortName} ascending.`
        }
      />

      <TempoPanel
        focus={`${pair.id}:${direction}`}
        label={`${pair.name} (${direction})`}
        notes={playbackNotes}
        totalBeats={events.length * 0.5}
        boundaries={
          shiftBeat === undefined ? undefined : [{ beat: shiftBeat, index: 1 }]
        }
        onActiveIndex={setActiveSegment}
        onStopped={() => setActiveSegment(0)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-4">
          <h2 className="text-sm font-semibold text-zinc-200">The hand-off</h2>
          <p className="mt-2 text-sm text-zinc-400">{pair.shiftNote}</p>
          <p className="mt-2 font-mono text-xs text-zinc-500">
            Range {pair.range[0]}–{pair.range[1]} · pivot up {pair.pivotUp} · pivot down{' '}
            {pair.pivotDown}
          </p>
        </section>
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-4">
          <h2 className="text-sm font-semibold text-zinc-200">Shapes</h2>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            <Link
              to={`/positions/${lower.id}`}
              className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300 hover:border-zinc-500"
            >
              Lower · {lower.shortName}
            </Link>
            <Link
              to={`/positions/${upper.id}`}
              className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300 hover:border-zinc-500"
            >
              Upper · {upper.shortName}
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
