import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { NoteBlock } from '../../components/routines/NoteBlock'
import { TempoPanel } from '../../components/routines/TempoPanel'
import { getInstrument } from '../../fretboard/instrument'
import { fillEvents, positionWindowFor, type FillResult } from '../../routines/build'
import { buildScaleMap, keyRootPc, scaleContentId } from '../../exercises/scaleMap'
import { getContent } from '../../theory/content'
import {
  ALL_POSITIONS,
  fillsForProgression,
  getPosition,
  getProgression,
} from '../../routines/data'
import type { Fill, Position } from '../../routines/types'
import { useAppStore } from '../../state/store'
import { NotFoundInline } from './NotFoundInline'

const positionMap = new Map(ALL_POSITIONS.map((position) => [position.id, position]))

interface FillCardProps {
  fill: Fill
  result: FillResult
  position?: Position
  instrument: ReturnType<typeof getInstrument>
  map: ReturnType<typeof buildScaleMap>
  progressionName: string
}

function FillCard({ fill, result, position, instrument, map, progressionName }: FillCardProps) {
  const [activeGroup, setActiveGroup] = useState(0)

  useEffect(() => {
    setActiveGroup(0)
  }, [fill.id, result.key])

  const playbackNotes = useMemo(
    () =>
      result.events.map((event) => ({
        midi: event.midi,
        beat: event.beat,
        durationBeats: event.durationBeats,
      })),
    [result.events],
  )

  const boundaries = useMemo(
    () => fill.groups.map((_, index) => ({ beat: index * 2, index })),
    [fill.groups],
  )

  return (
    <section className="rounded-xl border border-zinc-800/80 bg-panel p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">{fill.name}</h2>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">{fill.description}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className="rounded bg-zinc-900 px-2 py-1 text-zinc-300">
            Start {position?.shortName ?? fill.startPosition}
          </span>
          <span className="rounded bg-zinc-900 px-2 py-1 font-mono text-zinc-300">
            target {fill.target}
          </span>
          <span
            className={`rounded px-2 py-1 ${
              result.resolves
                ? 'bg-emerald-500/10 text-emerald-300'
                : 'bg-amber-500/10 text-amber-300'
            }`}
          >
            {result.resolves ? 'resolves' : 'check target'}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <NoteBlock
          events={result.events}
          windowStart={0}
          windowEnd={instrument.frets}
          totalBeats={result.totalBeats}
          bars={result.bars}
          bands={
            position
              ? [
                  {
                    startFret: positionWindowFor(position).start,
                    endFret: positionWindowFor(position).end,
                    label: position.shortName,
                    active: true,
                  },
                ]
              : undefined
          }
          activeSegment={activeGroup}
          mapNotes={map}
          caption={`${fill.groups.length} chord groups · one chord per half bar · key ${result.key}. Dimmed notes are not the current group.`}
        />
      </div>

      <div className="mt-4">
        <TempoPanel
          focus={fill.id}
          label={`${progressionName} — ${fill.name}`}
          notes={playbackNotes}
          totalBeats={result.totalBeats}
          boundaries={boundaries}
          onActiveIndex={setActiveGroup}
          onStopped={() => setActiveGroup(0)}
        />
      </div>

      <p className="mt-3 text-xs text-zinc-500">
        <span className="text-zinc-400">Variation:</span> {fill.variation}
      </p>
    </section>
  )
}

export function ProgressionPage() {
  const { id = '' } = useParams()
  const progression = getProgression(id)
  const [keyName, setKeyName] = useState(progression?.keys[0]?.key ?? 'C')
  const instrumentId = useAppStore((state) => state.settings.instrumentId)
  const instrument = getInstrument(instrumentId)

  const fills = progression ? fillsForProgression(progression.id) : []

  useEffect(() => {
    setKeyName(progression?.keys[0]?.key ?? 'C')
  }, [progression])

  const resolved = useMemo(() => {
    if (!progression) return []
    return fills.map((fill) => {
      const result = fillEvents(fill, progression, keyName, positionMap, instrument)
      const position = getPosition(fill.startPosition)
      return { fill, result, position }
    })
  }, [progression, fills, keyName, instrument])

  const map = useMemo(() => {
    if (!progression) return []
    const content = getContent(scaleContentId(progression.scale))
    return buildScaleMap(keyRootPc(keyName), content.intervals, instrument)
  }, [progression, keyName, instrument])

  if (!progression) return <NotFoundInline label="Progression" />

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass">{progression.display}</p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-50">{progression.name}</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">{progression.description}</p>
          <p className="mt-2 text-xs text-zinc-600">
            Playlist: {progression.songs.join('; ')}
          </p>
        </div>
        <div>
          <p className="mb-1 text-[11px] uppercase tracking-wide text-zinc-500">Key</p>
          <div className="flex rounded-lg border border-zinc-800 bg-panel p-0.5 text-sm">
            {progression.keys.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setKeyName(option.key)}
                className={`rounded-md px-3 py-1.5 ${
                  keyName === option.key
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {option.key}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 text-xs">
        {progression.keys
          .find((option) => option.key === keyName)
          ?.chords.map((chord, index) => (
            <span key={`${chord}-${index}`} className="rounded bg-zinc-900 px-2 py-1 font-mono text-zinc-300">
              {index + 1}. {chord}
            </span>
          ))}
      </div>

      <div className="flex flex-col gap-6">
        {resolved.map(({ fill, result, position }) =>
          result ? (
            <FillCard
              key={fill.id}
              fill={fill}
              result={result}
              position={position}
              instrument={instrument}
              map={map}
              progressionName={progression.name}
            />
          ) : null,
        )}
      </div>

      <Link to="/fills" className="text-sm text-brass hover:underline">
        ← All progressions
      </Link>
    </div>
  )
}
