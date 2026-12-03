import { fretFor, type Instrument } from './instrument'

export interface PlannedNote {
  midi: number
  string: number
  fret: number
  stretch: boolean
}

export interface PlannerSegment {
  startFret: number
  endFret: number
  /** Indices into the plan's notes. */
  noteIndices: number[]
  stretchIndices: number[]
}

export interface FingeringPlan {
  notes: PlannedNote[]
  segments: PlannerSegment[]
}

export interface PlanOptions {
  /** First fret of the starting hand position. */
  startFret: number
  /** Force the first note to this string/fret (a root anchor). */
  forcedFirst?: { string: number; fret: number }
  /** Maximum number of position shifts. */
  maxShifts: number
  /** Largest allowed jump between positions. */
  maxShiftDistance?: number
}

const DEFAULT_MAX_SHIFT = 12
const WINDOW_WIDTH = 5 // four frets plus one stretch fret

interface Candidate {
  string: number
  fret: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function maxStartFor(instrument: Instrument): number {
  // A four-fret position at the top of the neck starts at frets - 3.
  return Math.max(0, instrument.frets - 3)
}

function candidatesFor(
  midi: number,
  instrument: Instrument,
  startFret: number,
): Candidate[] {
  const end = startFret + WINDOW_WIDTH - 1
  const found: Candidate[] = []
  instrument.strings.forEach((_, string) => {
    const fret = fretFor(instrument, string, midi)
    if (fret !== null && fret >= startFret && fret <= end) {
      found.push({ string, fret })
    }
  })
  return found
}

function scoreCandidate(
  candidate: Candidate,
  prevString: number,
  prevFret: number,
  startFret: number,
): number {
  const travel = Math.abs(candidate.fret - prevFret)
  const stringJump = Math.abs(candidate.string - prevString) * 1.4
  const stretch = candidate.fret > startFret + 3 ? 2.5 : 0
  const highFret = candidate.fret * 0.03
  const repeated =
    candidate.string === prevString && candidate.fret === prevFret ? 6 : 0
  return travel + stringJump + stretch + highFret + repeated
}

function chooseCandidate(
  pool: Candidate[],
  prevString: number,
  prevFret: number,
  startFret: number,
): Candidate {
  let best = pool[0]
  let bestScore = scoreCandidate(best, prevString, prevFret, startFret)
  for (let i = 1; i < pool.length; i++) {
    const score = scoreCandidate(pool[i], prevString, prevFret, startFret)
    if (score < bestScore) {
      best = pool[i]
      bestScore = score
    }
  }
  return best
}

function directionAround(pitches: number[], index: number): number {
  const current = pitches[index]
  const next = pitches[index + 1]
  if (next !== undefined && next !== current) return Math.sign(next - current)
  const previous = pitches[index - 1]
  if (previous !== undefined && previous !== current) return Math.sign(current - previous)
  return 0
}

function chooseShiftStart(
  midi: number,
  pitches: number[],
  index: number,
  instrument: Instrument,
  currentStart: number,
  maxShiftDistance: number,
): number | null {
  const maxStart = maxStartFor(instrument)
  const direction = directionAround(pitches, index)
  let bestStart: number | null = null
  let bestScore = Infinity

  for (let start = 0; start <= maxStart; start++) {
    if (start === currentStart) continue
    if (Math.abs(start - currentStart) > maxShiftDistance) continue
    const currentCandidates = candidatesFor(midi, instrument, start)
    if (currentCandidates.length === 0) continue

    let coverage = 0
    const lookahead = Math.min(pitches.length, index + 6)
    for (let j = index; j < lookahead; j++) {
      if (candidatesFor(pitches[j], instrument, start).length > 0) coverage++
    }

    const distance = Math.abs(start - currentStart)
    const wrongDirection =
      (direction > 0 && start < currentStart) || (direction < 0 && start > currentStart)
        ? 5
        : 0
    const onlyStretch = currentCandidates.every(
      (candidate) => candidate.fret > start + 3,
    )

    const score =
      -coverage * 8 + distance * 1.1 + wrongDirection + (onlyStretch ? 2 : 0)

    if (score < bestScore || (score === bestScore && distance < Math.abs((bestStart ?? start) - currentStart))) {
      bestScore = score
      bestStart = start
    }
  }

  return bestStart
}

function newSegment(startFret: number): PlannerSegment {
  return { startFret, endFret: startFret + 3, noteIndices: [], stretchIndices: [] }
}

/**
 * Map a pitch sequence onto the neck using a four-fret hand position with an
 * optional fifth-fret stretch. Shifts only when a note cannot be reached.
 * Returns null if the sequence cannot be completed within the shift budget.
 */
export function planFingering(
  pitches: number[],
  instrument: Instrument,
  options: PlanOptions,
): FingeringPlan | null {
  if (pitches.length === 0) return { notes: [], segments: [] }

  const maxShiftDistance = options.maxShiftDistance ?? DEFAULT_MAX_SHIFT
  const maxStart = maxStartFor(instrument)
  let currentStart = clamp(options.startFret, 0, maxStart)

  if (options.forcedFirst) {
    const { string, fret } = options.forcedFirst
    if (fret < currentStart || fret > currentStart + WINDOW_WIDTH - 1) return null
    if (instrument.strings[string]?.midi + fret !== pitches[0]) return null
  }

  const notes: PlannedNote[] = []
  const segments: PlannerSegment[] = [newSegment(currentStart)]
  let currentSegment = segments[0]
  let shifts = 0
  let prevString = options.forcedFirst?.string ?? 0
  let prevFret = options.forcedFirst?.fret ?? currentStart

  for (let index = 0; index < pitches.length; index++) {
    const midi = pitches[index]

    if (index === 0 && options.forcedFirst) {
      const { string, fret } = options.forcedFirst
      const stretch = fret > currentStart + 3
      notes.push({ midi, string, fret, stretch })
      currentSegment.noteIndices.push(index)
      if (stretch) currentSegment.stretchIndices.push(index)
      prevString = string
      prevFret = fret
      continue
    }

    let pool = candidatesFor(midi, instrument, currentStart)

    if (pool.length === 0) {
      if (shifts >= options.maxShifts) return null
      const shifted = chooseShiftStart(
        midi,
        pitches,
        index,
        instrument,
        currentStart,
        maxShiftDistance,
      )
      if (shifted === null) return null

      currentStart = shifted
      currentSegment = newSegment(currentStart)
      segments.push(currentSegment)
      shifts++
      pool = candidatesFor(midi, instrument, currentStart)
      if (pool.length === 0) return null
    }

    // Prefer notes inside the four-fret core; use the fifth-fret stretch only
    // when nothing else is reachable.
    const core = pool.filter((candidate) => candidate.fret <= currentStart + 3)
    const stretch = pool.filter((candidate) => candidate.fret === currentStart + 4)
    const choice = chooseCandidate(
      core.length > 0 ? core : stretch,
      prevString,
      prevFret,
      currentStart,
    )
    const isStretch = choice.fret > currentStart + 3

    notes.push({ midi, string: choice.string, fret: choice.fret, stretch: isStretch })
    currentSegment.noteIndices.push(index)
    if (isStretch) currentSegment.stretchIndices.push(index)
    prevString = choice.string
    prevFret = choice.fret
  }

  for (const segment of segments) {
    segment.endFret = Math.min(
      instrument.frets,
      segment.startFret + (segment.stretchIndices.length > 0 ? 4 : 3),
    )
  }

  return { notes, segments }
}
