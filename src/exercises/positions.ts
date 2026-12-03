import { planFingering } from '../fretboard/fingering'
import type { Instrument } from '../fretboard/instrument'
import type { ContentDef } from '../theory/content'
import { mod12, parseNote, pcName } from '../theory/notes'
import { buildOffsets } from './patterns'
import type { ExerciseDef, Octaves } from './types'

export interface PositionAnchor {
  /** Index in the sorted playable-position list. */
  index: number
  /** String the tonic starts on. */
  string: number
  /** Fret the tonic starts on. */
  fret: number
  midi: number
  /** First fret of the run's hand position. */
  startFret: number
  /** Last fret used by the run. */
  endFret: number
  /** Standard position number (first fret of the hand). */
  positionNumber: number
  positionLabel: string
  rootLabel: string
  shifts: number
  signature: string
}

export function ordinalPosition(fret: number): string {
  if (fret === 0) return 'Open'
  const mod100 = fret % 100
  const mod10 = fret % 10
  let suffix = 'th'
  if (mod100 < 11 || mod100 > 13) {
    if (mod10 === 1) suffix = 'st'
    else if (mod10 === 2) suffix = 'nd'
    else if (mod10 === 3) suffix = 'rd'
  }
  return `${fret}${suffix}`
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Enumerate the places the tonic can start where a complete run fits the
 * instrument. Each result is a playable position for the scale.
 */
export function playablePositions(
  def: ExerciseDef,
  content: ContentDef,
  root: string,
  instrument: Instrument,
  octaves: Octaves,
): PositionAnchor[] {
  const rootPc = parseNote(root)
  const preferFlat = root.includes('b')
  const offsets = buildOffsets(content, def.pattern, octaves, def.direction)
  if (offsets[0] !== 0) return []

  const openMidis = instrument.strings.map((string) => string.midi)
  const lowest = Math.min(...openMidis)
  const highest = Math.max(...openMidis) + instrument.frets
  const maxShifts = octaves === 1 ? 0 : 3
  const maxStart = Math.max(0, instrument.frets - 3)
  const seen = new Set<string>()
  const anchors: PositionAnchor[] = []

  instrument.strings.forEach((string, stringIndex) => {
    for (let fret = 0; fret <= instrument.frets; fret++) {
      const midi = string.midi + fret
      if (mod12(midi) !== mod12(rootPc)) continue
      if (midi < lowest || midi + octaves * 12 > highest) continue

      const startFret = clamp(fret - 1, 0, maxStart)
      const pitches = offsets.map((offset) => midi + offset)
      if (Math.max(...pitches) > highest) continue

      const plan = planFingering(pitches, instrument, {
        startFret,
        forcedFirst: { string: stringIndex, fret },
        maxShifts,
      })
      if (!plan) continue

      const signature = plan.notes
        .map((note) => `${note.string}:${note.fret}`)
        .join(',')
      if (seen.has(signature)) continue
      seen.add(signature)

      const segmentStart = Math.min(...plan.segments.map((segment) => segment.startFret))
      const segmentEnd = Math.max(...plan.segments.map((segment) => segment.endFret))
      const positionNumber = plan.segments[0].startFret

      anchors.push({
        index: 0,
        string: stringIndex,
        fret,
        midi,
        startFret: segmentStart,
        endFret: segmentEnd,
        positionNumber,
        positionLabel: ordinalPosition(positionNumber),
        rootLabel: `root ${pcName(rootPc, preferFlat)} on ${string.name}, fret ${fret}`,
        shifts: plan.segments.length - 1,
        signature,
      })
    }
  })

  anchors.sort(
    (a, b) =>
      a.startFret - b.startFret ||
      a.string - b.string ||
      a.fret - b.fret,
  )
  anchors.forEach((anchor, index) => {
    anchor.index = index
  })

  return anchors
}
