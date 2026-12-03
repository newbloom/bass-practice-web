import { mod12 } from '../theory/notes'
import { fretFor, POSITION_SPAN, type Instrument } from './instrument'

export interface PlacedNote {
  midi: number
  /** Index into instrument.strings, low -> high. */
  string: number
  fret: number
}

export interface PositionWindow {
  /** First fret included in the position. */
  start: number
  /** Last fret included in the position. */
  end: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** All (string, fret) locations of a pitch inside a fret window. */
export function candidatesFor(
  midi: number,
  instrument: Instrument,
  window: PositionWindow,
): PlacedNote[] {
  const found: PlacedNote[] = []
  instrument.strings.forEach((_, stringIndex) => {
    const fret = fretFor(instrument, stringIndex, midi)
    if (fret !== null && fret >= window.start && fret <= window.end) {
      found.push({ midi, string: stringIndex, fret })
    }
  })
  return found
}

/**
 * Map a melodic pitch sequence onto the neck inside a position window.
 * Greedy with small penalties for hand travel, string jumps and high frets.
 * Falls back to the whole neck for notes outside the window.
 */
export function placePitches(
  pitches: number[],
  instrument: Instrument,
  window: PositionWindow,
  options: { avoidOpen?: boolean } = {},
): PlacedNote[] {
  const wholeNeck: PositionWindow = { start: 0, end: instrument.frets }
  let prevString = 0
  let prevFret = window.start

  return pitches.map((midi) => {
    let candidates = candidatesFor(midi, instrument, window)
    if (options.avoidOpen) {
      const stopped = candidates.filter((candidate) => candidate.fret > 0)
      if (stopped.length > 0) candidates = stopped
    }
    if (candidates.length === 0) candidates = candidatesFor(midi, instrument, wholeNeck)
    if (candidates.length === 0) {
      // Pitch is below the instrument's range; clamp to the lowest string.
      candidates = [{ midi, string: 0, fret: 0 }]
    }

    const scored = candidates.map((candidate) => {
      const travel = Math.abs(candidate.fret - prevFret)
      const stringJump = Math.abs(candidate.string - prevString) * 1.4
      const highFret = candidate.fret * 0.04
      const repeated = candidate.string === prevString && candidate.fret === prevFret ? 6 : 0
      return { candidate, score: travel + stringJump + highFret + repeated }
    })

    scored.sort((a, b) => a.score - b.score)
    const chosen = scored[0].candidate
    prevString = chosen.string
    prevFret = chosen.fret
    return chosen
  })
}

/** Suggested left-hand finger for a fret within a position window. */
export function fingerFor(fret: number, window: PositionWindow): 1 | 2 | 3 | 4 {
  if (window.start === 0 && fret === 0) return 1
  const relative = fret - window.start + 1
  return clamp(relative, 1, 4) as 1 | 2 | 3 | 4
}

/**
 * Pick a sensible default five-fret position for a key: the lowest fret
 * where the root appears in the open half of the neck.
 */
export function defaultPositionStart(
  instrument: Instrument,
  rootPc: number,
): number {
  const maxStart = Math.max(0, instrument.frets - (POSITION_SPAN - 1))
  let best: number | null = null

  instrument.strings.forEach((string) => {
    for (let fret = 0; fret <= Math.min(instrument.frets, 12); fret++) {
      if (mod12(string.midi + fret) !== mod12(rootPc)) continue
      if (best === null || fret < best) best = fret
    }
  })

  if (best === null) return 0
  return clamp(best - 1, 0, maxStart)
}

export function positionWindow(
  instrument: Instrument,
  start: number | 'full',
): PositionWindow {
  if (start === 'full') return { start: 0, end: instrument.frets }
  const maxStart = Math.max(0, instrument.frets - (POSITION_SPAN - 1))
  const clamped = clamp(start, 0, maxStart)
  return { start: clamped, end: Math.min(instrument.frets, clamped + POSITION_SPAN - 1) }
}

/** Every four-fret position that fits on the instrument. */
export function positionWindows(instrument: Instrument): PositionWindow[] {
  const windows: PositionWindow[] = []
  const maxStart = Math.max(0, instrument.frets - (POSITION_SPAN - 1))
  for (let start = 0; start <= maxStart; start++) {
    windows.push({ start, end: Math.min(instrument.frets, start + POSITION_SPAN - 1) })
  }
  return windows
}
