import type { Instrument } from '../fretboard/instrument'
import type { ResolvedNote } from '../exercises/types'
import type { MapNote } from '../exercises/scaleMap'
import type { LabelMode } from '../state/store'
import { intervalShort } from '../theory/notes'

export interface FretboardBand {
  startFret: number
  endFret: number
  label?: string
  active?: boolean
}

interface FretboardProps {
  instrument: Instrument
  windowStart: number
  windowEnd: number
  events: ResolvedNote[]
  labelMode: LabelMode
  leftHanded: boolean
  showFretNumbers: boolean
  bands?: FretboardBand[]
  /** When set, notes from other segments are dimmed. */
  activeSegment?: number
  /** Every scale tone on the neck, drawn behind the active notes. */
  mapNotes?: MapNote[]
}

const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15, 17, 19, 21, 24])
const BRASS = '#e0a458'
const NOTE_FILL = '#d6d3d1'

export function Fretboard({
  instrument,
  windowStart,
  windowEnd,
  events,
  labelMode,
  leftHanded,
  showFretNumbers,
  bands,
  activeSegment,
  mapNotes,
}: FretboardProps) {
  const stringCount = instrument.strings.length
  const rowGap = 26
  const fretWidth = 42
  const showOpen = windowStart === 0
  const left = showOpen ? 60 : 46
  const right = 20
  const top = 30
  const boardHeight = (stringCount - 1) * rowGap
  const height = boardHeight + top * 2 + 22

  const firstFret = showOpen ? 1 : windowStart
  const columnCount = Math.max(1, windowEnd - firstFret + 1)
  const width = left + columnCount * fretWidth + right

  const stringY = (stringIndex: number): number => {
    const row = leftHanded ? stringIndex : stringCount - 1 - stringIndex
    return top + row * rowGap
  }

  const fretX = (fret: number): number => {
    if (fret === 0) return left - 20
    return left + (fret - firstFret + 0.5) * fretWidth
  }

  const boundaryX = (fret: number): number => {
    if (showOpen) {
      if (fret <= 1) return left
      return left + (fret - 1) * fretWidth
    }
    return left + (Math.max(fret, firstFret) - firstFret) * fretWidth
  }

  // Deduplicate markers by string/fret, preferring the active segment and roots.
  const markers = new Map<string, ResolvedNote>()
  for (const event of events) {
    if (event.fret < windowStart || event.fret > windowEnd) continue
    const key = `${event.string}:${event.fret}`
    const existing = markers.get(key)
    if (!existing) {
      markers.set(key, event)
      continue
    }
    const eventActive = activeSegment === undefined || event.segmentIndex === activeSegment
    const existingActive =
      activeSegment === undefined || existing.segmentIndex === activeSegment
    if (eventActive && !existingActive) {
      markers.set(key, event)
    } else if (eventActive === existingActive) {
      if (event.degree === '1' && existing.degree !== '1') markers.set(key, event)
    }
  }

  return (
    <div className="thin-scroll overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="fretboard-svg"
        style={{
          width: '100%',
          maxWidth: Math.min(960, Math.max(360, width * 1.7)),
          display: 'block',
          margin: '0 auto',
        }}
        role="img"
        aria-label={`Fretboard diagram, frets ${windowStart} to ${windowEnd}`}
      >
        {/* Neck */}
        <rect
          x={left}
          y={top - rowGap / 2}
          width={columnCount * fretWidth}
          height={boardHeight + rowGap}
          rx={6}
          fill="#1b1917"
          stroke="#2c2925"
        />

        {/* Position bands */}
        {bands
          ?.slice()
          .sort((a, b) => Number(Boolean(a.active)) - Number(Boolean(b.active)))
          .map((band, index) => {
          const startFret = Math.max(band.startFret, showOpen ? 1 : firstFret)
          const startX = band.startFret <= 0 ? left : boundaryX(startFret)
          const endX = boundaryX(Math.min(band.endFret + 1, windowEnd + 1))
          const active = band.active ?? false
          return (
            <g key={`band-${index}`}>
              <rect
                x={startX}
                y={top - rowGap / 2}
                width={Math.max(4, endX - startX)}
                height={boardHeight + rowGap}
                fill={active ? 'rgba(224,164,88,0.16)' : 'rgba(255,255,255,0.035)'}
                stroke={active ? 'rgba(224,164,88,0.55)' : 'rgba(255,255,255,0.08)'}
                strokeWidth={1}
              />
              {band.label && (
                <text
                  x={(startX + endX) / 2}
                  y={12}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={active ? 700 : 500}
                  fill={active ? '#e0a458' : '#78716c'}
                  fontFamily="var(--font-sans)"
                >
                  {band.label}
                </text>
              )}
            </g>
          )
        })}

        {/* Inlays */}
        {Array.from({ length: columnCount }, (_, i) => firstFret + i)
          .filter((fret) => INLAY_FRETS.has(fret))
          .map((fret) => {
            const x = left + (fret - firstFret + 0.5) * fretWidth
            const midY = top + boardHeight / 2
            if (fret === 12) {
              return (
                <g key={fret}>
                  <circle className="inlay" cx={x} cy={midY - 10} r={3.2} fill="#3f3a33" />
                  <circle className="inlay" cx={x} cy={midY + 10} r={3.2} fill="#3f3a33" />
                </g>
              )
            }
            return <circle className="inlay" key={fret} cx={x} cy={midY} r={3.2} fill="#3f3a33" />
          })}

        {/* Frets */}
        {Array.from({ length: columnCount + 1 }, (_, i) => {
          const x = left + i * fretWidth
          const isNut = showOpen && i === 0
          return (
            <line
              key={`fret-${i}`}
              x1={x}
              y1={top - rowGap / 2}
              x2={x}
              y2={top + boardHeight + rowGap / 2}
              stroke={isNut ? '#8a8377' : '#3a352e'}
              strokeWidth={isNut ? 4 : 1.5}
            />
          )
        })}

        {/* Strings */}
        {instrument.strings.map((string, index) => {
          const y = stringY(index)
          const thickness = 1.2 + (stringCount - 1 - index) * 0.5
          return (
            <g key={string.name + index}>
              <line
                x1={left}
                y1={y}
                x2={left + columnCount * fretWidth}
                y2={y}
                stroke="#8b857a"
                strokeWidth={thickness}
                strokeLinecap="round"
              />
              <text
                x={6}
                y={y + 3}
                fill="#78716c"
                fontSize={8}
                fontFamily="var(--font-mono)"
              >
                {string.name}
              </text>
            </g>
          )
        })}

        {/* Fret numbers */}
        {showFretNumbers &&
          Array.from({ length: columnCount }, (_, i) => firstFret + i).map((fret) => (
            <text
              key={`num-${fret}`}
              x={left + (fret - firstFret + 0.5) * fretWidth}
              y={height - 6}
              fill="#78716c"
              fontSize={9}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
            >
              {fret}
            </text>
          ))}

        {/* Scale map: every tone on the neck as a muted reference dot */}
        {mapNotes?.map((note) => {
          if (note.fret < windowStart || note.fret > windowEnd) return null
          const active = markers.has(`${note.string}:${note.fret}`)
          if (active) return null
          return (
            <circle
              key={`map-${note.string}:${note.fret}`}
              cx={fretX(note.fret)}
              cy={stringY(note.string)}
              r={3.6}
              fill={note.isRoot ? '#7a5c32' : '#4a453e'}
              opacity={0.65}
            />
          )
        })}

        {/* Notes */}
        {Array.from(markers.values()).map((event) => {
          const x = fretX(event.fret)
          const y = stringY(event.string)
          const isRoot = event.degree === '1'
          const label = eventLabel(event, labelMode)
          const dimmed =
            activeSegment !== undefined && event.segmentIndex !== activeSegment
          return (
            <g
              key={`${event.string}:${event.fret}`}
              className={isRoot ? 'marker marker-root' : 'marker marker-note'}
              opacity={dimmed ? 0.28 : 1}
            >
              <circle
                cx={x}
                cy={y}
                r={10}
                fill={isRoot ? BRASS : NOTE_FILL}
                stroke={isRoot ? '#f5d9a8' : '#1b1917'}
                strokeWidth={1}
              />
              {event.stretch && (
                <circle
                  cx={x}
                  cy={y}
                  r={13}
                  fill="none"
                  stroke={isRoot ? '#f5d9a8' : '#a8a29e'}
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />
              )}
              {label && (
                <text
                  x={x}
                  y={y + 3.4}
                  textAnchor="middle"
                  fontSize={label.length > 2 ? 7 : 9}
                  fontWeight={700}
                  fill="#1c1917"
                  fontFamily="var(--font-sans)"
                >
                  {label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function eventLabel(event: ResolvedNote, mode: LabelMode): string {
  switch (mode) {
    case 'note':
      return event.note.replace(/-?\d+$/, '')
    case 'degree':
      return event.degree
    case 'interval':
      return intervalShort(event.rootOffset)
    case 'none':
      return ''
  }
}
