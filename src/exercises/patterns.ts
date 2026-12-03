import type { ContentDef } from '../theory/content'
import type { Direction, Octaves, PatternId } from './types'

export const SKIP_BY_PATTERN: Partial<Record<PatternId, number>> = {
  thirds: 2,
  fourths: 3,
  fifths: 4,
  sixths: 5,
  sevenths: 6,
  octaves: 7,
}

/** Scale steps for a content type, one octave plus the octave root. */
export function buildSteps(content: ContentDef, octaves: Octaves): number[] {
  const steps: number[] = []
  for (let octave = 0; octave < octaves; octave++) {
    for (const interval of content.intervals) {
      steps.push(interval + octave * 12)
    }
  }
  steps.push(content.intervals[0] + octaves * 12)
  return steps
}

function range(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i)
}

function skipPairs(count: number, skip: number): number[] {
  const out: number[] = []
  for (let i = 0; i + skip < count; i++) {
    out.push(i, i + skip)
  }
  return out
}

function sequence(count: number, group: number[]): number[] {
  const out: number[] = []
  const width = Math.max(...group) + 1
  for (let i = 0; i + width <= count; i++) {
    for (const offset of group) out.push(i + offset)
  }
  return out
}

export function patternIndices(count: number, pattern: PatternId): number[] {
  const skip = SKIP_BY_PATTERN[pattern]
  if (skip !== undefined) return skipPairs(count, skip)

  switch (pattern) {
    case 'straight':
      return range(count)
    case 'seq1234':
      return sequence(count, [0, 1, 2, 3])
    case 'seq1324':
      return sequence(count, [0, 2, 1, 3])
    case 'inversions':
      return range(count)
  }

  return range(count)
}

/** Semitone offsets from the root for the whole exercise. */
export function buildOffsets(
  content: ContentDef,
  pattern: PatternId,
  octaves: Octaves,
  direction: Direction,
): number[] {
  if (pattern === 'inversions') {
    return inversionOffsets(content, octaves)
  }

  const steps = buildSteps(content, octaves)
  const indices = patternIndices(steps.length, pattern)
  const offsets = indices.map((i) => steps[i])

  if (direction === 'desc') return offsets.slice().reverse()
  if (direction === 'both') {
    return offsets.concat(offsets.slice(0, -1).reverse())
  }
  return offsets
}

function inversionOffsets(content: ContentDef, octaves: Octaves): number[] {
  const size = content.intervals.length
  const out: number[] = []
  const rounds = octaves === 2 ? 2 : 1
  for (let round = 0; round < rounds; round++) {
    for (let inversion = 0; inversion < size; inversion++) {
      for (let i = 0; i < size; i++) {
        const index = inversion + i
        const octave = Math.floor(index / size)
        out.push(content.intervals[index % size] + octave * 12 + round * 12)
      }
      // Close the shape on the octave of its lowest note.
      out.push(content.intervals[inversion] + 12 + round * 12)
    }
  }
  return out
}
