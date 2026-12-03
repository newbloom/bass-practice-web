import { describe, expect, it } from 'vitest'
import { getExercise } from '../src/exercises/catalog'
import { resolveExercise } from '../src/exercises/engine'
import { playablePositions } from '../src/exercises/positions'
import { buildScaleMap } from '../src/exercises/scaleMap'
import { getInstrument } from '../src/fretboard/instrument'
import { getContent } from '../src/theory/content'
import { ALL_KEYS, parseNote } from '../src/theory/notes'

const pbass = getInstrument('pbass')
const major = getExercise('major-scale')!
const majorContent = getContent('major')

function segmentStarts(root: string) {
  const anchors = playablePositions(major, majorContent, root, pbass, 2)
  return anchors.map((anchor) => {
    const resolved = resolveExercise(major, {
      root,
      instrument: pbass,
      octaves: 2,
      anchor,
    })
    return resolved.segments.map((segment) => segment.startFret)
  })
}

describe('two-octave shift planning', () => {
  it('walks C major from the first anchor without a long leap', () => {
    const [first] = segmentStarts('C')
    expect(first).toEqual([2, 6, 10, 13])
    for (let index = 1; index < first.length; index++) {
      expect(first[index] - first[index - 1]).toBeLessThanOrEqual(4)
    }
  })

  it('never jumps more than four frets between positions in any key', () => {
    for (const key of ALL_KEYS) {
      for (const starts of segmentStarts(key)) {
        for (let index = 1; index < starts.length; index++) {
          expect(
            starts[index] - starts[index - 1],
            `${key}: ${starts.join(' → ')}`,
          ).toBeLessThanOrEqual(4)
        }
      }
    }
  })

  it('does not leave a six-fret hole after C3 on the G string', () => {
    const anchors = playablePositions(major, majorContent, 'C', pbass, 2)
    const resolved = resolveExercise(major, {
      root: 'C',
      instrument: pbass,
      octaves: 2,
      anchor: anchors[0],
    })
    const c3 = resolved.events.find((event) => event.note === 'C3')
    const next = resolved.events[resolved.events.indexOf(c3!) + 1]
    expect(c3).toBeDefined()
    expect(next).toBeDefined()
    expect(next.fret - c3!.fret).toBeLessThanOrEqual(4)
  })
})

describe('scale map', () => {
  it('places every C major tone at every playable location', () => {
    const map = buildScaleMap(parseNote('C'), majorContent.intervals, pbass)
    expect(map.length).toBeGreaterThan(40)
    expect(map.some((note) => note.note === 'C2')).toBe(true)
    expect(map.every((note) => note.fret >= 0 && note.fret <= pbass.frets)).toBe(true)
    expect(new Set(map.map((note) => note.pc))).toEqual(
      new Set(majorContent.intervals.map((interval) => interval % 12)),
    )
  })

  it('includes duplicate pitch locations across strings', () => {
    const map = buildScaleMap(parseNote('C'), majorContent.intervals, pbass)
    const c3 = map.filter((note) => note.note === 'C3')
    expect(c3.length).toBeGreaterThan(1)
  })
})
