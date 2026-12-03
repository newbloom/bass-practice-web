import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { NoteBlock } from '../../components/routines/NoteBlock'
import { TempoPanel } from '../../components/routines/TempoPanel'
import { getInstrument } from '../../fretboard/instrument'
import { positionEvents, totalBars } from '../../routines/build'
import { buildMapForContent } from '../../exercises/scaleMap'
import { getContent } from '../../theory/content'
import { getPair, getPosition, UPPER_POSITIONS, POSITIONS } from '../../routines/data'
import { useAppStore } from '../../state/store'
import { NotFoundInline } from './NotFoundInline'

export function PositionPage() {
  const { id = '' } = useParams()
  const position = getPosition(id)
  const instrumentId = useAppStore((state) => state.settings.instrumentId)
  const instrument = getInstrument(instrumentId)

  const events = useMemo(
    () => (position ? positionEvents(position, instrument) : []),
    [position, instrument],
  )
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

  if (!position) return <NotFoundInline label="Position" />

  const pair = getPair(position.pair)
  const siblings = position.id.endsWith('o') ? UPPER_POSITIONS : POSITIONS
  const index = siblings.findIndex((candidate) => candidate.id === position.id)
  const prev = siblings[index - 1]
  const next = siblings[index + 1]

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass">
            Position {position.number} · {position.shape} shape
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-50">{position.name}</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">{position.character}</p>
        </div>
        <div className="flex gap-2">
          {prev && (
            <Link
              to={`/positions/${prev.id}`}
              className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
            >
              ← {prev.shortName}
            </Link>
          )}
          {next && (
            <Link
              to={`/positions/${next.id}`}
              className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
            >
              {next.shortName} →
            </Link>
          )}
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Box" value={`Frets ${position.box[0]}–${position.box[1]}`} />
        <Fact label="Core" value={`Frets ${position.core[0]}–${position.core[1]}`} />
        <Fact label="Stretch fret" value={String(position.stretch)} />
        <Fact label="Open strings" value={position.openStrings ? 'Yes' : 'No'} />
      </div>

      <NoteBlock
        events={events}
        windowStart={0}
        windowEnd={instrument.frets}
        totalBeats={events.length * 0.5}
        bars={totalBars(events)}
        bands={[{ startFret: position.core[0], endFret: position.core[1], label: 'core', active: true }]}
        mapNotes={map}
        caption="C major across the neck. Small dots are the full scale map; the bright notes are this shape."
      />

      <TempoPanel
        focus={position.id}
        label={position.name}
        notes={playbackNotes}
        totalBeats={events.length * 0.5}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-4">
          <h2 className="text-sm font-semibold text-zinc-200">Roots</h2>
          <ul className="mt-2 space-y-1 text-sm text-zinc-400">
            {position.roots.map((root) => (
              <li key={`${root.note}-${root.string}`} className="font-mono text-xs">
                {root.note} — {root.string} string, fret {root.fret}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-4">
          <h2 className="text-sm font-semibold text-zinc-200">Instrument notes</h2>
          <p className="mt-2 text-sm text-zinc-400">{position.mustang}</p>
        </section>
      </div>

      {pair && (
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-4">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Pair exercise</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium text-zinc-200">{pair.name}</p>
              <p className="text-xs text-zinc-500">{pair.shiftNote}</p>
            </div>
            <Link
              to={`/pairs/${pair.id}`}
              className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
            >
              Open pair →
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-800/80 bg-panel px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-0.5 text-sm text-zinc-200">{value}</p>
    </div>
  )
}
