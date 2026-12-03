import type { Instrument } from '../fretboard/instrument'
import type { ResolvedNote } from '../exercises/types'

export interface TabBadge {
  beat: number
  label: string
  active?: boolean
}

interface TabProps {
  instrument: Instrument
  events: ResolvedNote[]
  totalBeats: number
  bars: number
  badges?: TabBadge[]
  repeatCount?: number
}

const LEFT = 34
const RIGHT = 24
const TOP = 22
const ROW_GAP = 22
const PX_PER_BEAT = 58
const BARS_PER_SYSTEM = 4
const SYSTEM_GAP = 30

export function Tab({ instrument, events, totalBeats, bars, badges, repeatCount }: TabProps) {
  const rows = instrument.strings.length
  const systemHeight = TOP + (rows - 1) * ROW_GAP + 28
  const systemCount = Math.max(1, Math.ceil(bars / BARS_PER_SYSTEM))
  const maxBarsInSystem =
    systemCount === 1 ? Math.max(1, Math.min(BARS_PER_SYSTEM, bars)) : BARS_PER_SYSTEM
  const width = LEFT + maxBarsInSystem * 4 * PX_PER_BEAT + RIGHT
  const height = systemCount * systemHeight + SYSTEM_GAP

  return (
    <div className="thin-scroll overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="tab-svg"
        style={{ minWidth: Math.min(width, 900), width: '100%' }}
        role="img"
        aria-label="Tablature"
      >
        {Array.from({ length: systemCount }, (_, systemIndex) => {
          const startBar = systemIndex * BARS_PER_SYSTEM
          const endBar = Math.min(bars, startBar + BARS_PER_SYSTEM)
          const systemBars = Math.max(1, endBar - startBar)
          const systemBeatStart = startBar * 4
          const systemBeatEnd = systemBeatStart + systemBars * 4
          const systemY = systemIndex * systemHeight
          const rowY = (stringIndex: number): number =>
            systemY + TOP + (rows - 1 - stringIndex) * ROW_GAP
          const visibleNotes = events.filter(
            (event) => event.beat >= systemBeatStart && event.beat < systemBeatEnd,
          )

          return (
            <g key={`system-${systemIndex}`}>
              {/* String lines */}
              {instrument.strings.map((string, index) => (
                <line
                  key={`${systemIndex}-${string.name}${index}`}
                  x1={LEFT}
                  y1={rowY(index)}
                  x2={LEFT + systemBars * 4 * PX_PER_BEAT}
                  y2={rowY(index)}
                  stroke="#57534e"
                  strokeWidth={1}
                />
              ))}

              {/* String labels */}
              {instrument.strings.map((string, index) => (
                <text
                  key={`label-${systemIndex}-${string.name}${index}`}
                  x={12}
                  y={rowY(index) + 3.5}
                  fill="#78716c"
                  fontSize={9}
                  fontFamily="var(--font-mono)"
                >
                  {string.name}
                </text>
              ))}

              {/* Bar lines and numbers */}
              {Array.from({ length: systemBars + 1 }, (_, localBar) => {
                const x = LEFT + localBar * 4 * PX_PER_BEAT
                const barNumber = startBar + localBar
                return (
                  <g key={`bar-${systemIndex}-${localBar}`}>
                    <line
                      x1={x}
                      y1={systemY + TOP - 4}
                      x2={x}
                      y2={rowY(0) + 8}
                      stroke={localBar === 0 && systemIndex === 0 ? '#a8a29e' : '#3f3f46'}
                      strokeWidth={localBar === 0 && systemIndex === 0 ? 2 : 1}
                    />
                    {barNumber < bars && (
                      <text
                        x={x + 3}
                        y={rowY(rows - 1) + 20}
                        fill="#57534e"
                        fontSize={8}
                        fontFamily="var(--font-mono)"
                      >
                        {barNumber + 1}
                      </text>
                    )}
                  </g>
                )
              })}

              {/* Notes */}
              {visibleNotes.map((event, index) => {
                const x = LEFT + (event.beat - systemBeatStart) * PX_PER_BEAT + 4
                const y = rowY(event.string) + 4
                const isRoot = event.degree === '1'
                return (
                  <text
                    key={`${event.beat}-${index}`}
                    x={x}
                    y={y}
                    className={isRoot ? 'tab-root' : 'tab-note'}
                    fill={isRoot ? '#e0a458' : '#e7e5e4'}
                    fontSize={11}
                    fontWeight={isRoot ? 700 : 500}
                    fontFamily="var(--font-mono)"
                  >
                    {event.fret}
                  </text>
                )
              })}

              {/* Position badges */}
              {badges
                ?.filter(
                  (badge) =>
                    badge.beat >= systemBeatStart && badge.beat < systemBeatEnd,
                )
                .map((badge, badgeIndex) => {
                  const x = LEFT + (badge.beat - systemBeatStart) * PX_PER_BEAT
                  return (
                    <g key={`badge-${systemIndex}-${badgeIndex}`}>
                      <line
                        x1={x}
                        y1={systemY + 14}
                        x2={x}
                        y2={systemY + TOP - 6}
                        stroke={badge.active ? '#e0a458' : '#57534e'}
                        strokeWidth={1}
                        strokeDasharray="2 2"
                      />
                      <text
                        x={x + 3}
                        y={systemY + 12}
                        fill={badge.active ? '#e0a458' : '#a8a29e'}
                        fontSize={8}
                        fontFamily="var(--font-sans)"
                      >
                        {badge.label}
                      </text>
                    </g>
                  )
                })}
            </g>
          )
        })}

        {repeatCount && repeatCount > 1 && (
          <text
            x={width - RIGHT}
            y={height - 8}
            textAnchor="end"
            fill="#e0a458"
            fontSize={9}
            fontFamily="var(--font-mono)"
          >
            ×{repeatCount}
          </text>
        )}
      </svg>
    </div>
  )
}
