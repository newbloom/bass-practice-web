import { describe, expect, it } from 'vitest'
import { buildOffsets, patternIndices } from '../src/exercises/patterns'
import { resolveExercise } from '../src/exercises/engine'
import { EXERCISES, getExercise } from '../src/exercises/catalog'
import { getInstrument, INSTRUMENTS } from '../src/fretboard/instrument'
import { defaultPositionStart, positionWindows } from '../src/fretboard/place'
import { getContent } from '../src/theory/content'
import { ordinalPosition, playablePositions } from '../src/exercises/positions'
import {
  buildRun,
  runCycleBoundaries,
  runPlaybackNotes,
} from '../src/exercises/run'
import {
  ALL_KEYS,
  degreeLabel,
  intervalShort,
  midiNoteName,
  parseNote,
  pcName,
} from '../src/theory/notes'

describe('note math', () => {
  it('parses natural and accidental note names', () => {
    expect(parseNote('C')).toBe(0)
    expect(parseNote('F#')).toBe(6)
    expect(parseNote('Bb')).toBe(10)
    expect(parseNote('C##')).toBe(2)
  })

  it('spells notes with sharps and flats', () => {
    expect(pcName(6, false)).toBe('F#')
    expect(pcName(6, true)).toBe('Gb')
    expect(midiNoteName(28)).toBe('E1')
    expect(midiNoteName(43)).toBe('G2')
  })

  it('labels degrees and intervals', () => {
    expect(degreeLabel(3)).toBe('b3')
    expect(degreeLabel(12)).toBe('1')
    expect(intervalShort(4)).toBe('M3')
  })
})

describe('patterns', () => {
  it('builds an ascending scale plus octave root', () => {
    expect(buildOffsets(getContent('major'), 'straight', 1, 'asc')).toEqual([
      0, 2, 4, 5, 7, 9, 11, 12,
    ])
  })

  it('builds up-a-third-down-a-step', () => {
    expect(patternIndices(7, 'thirds')).toEqual([0, 2, 1, 3, 2, 4, 3, 5, 4, 6])
  })

  it('adds the descending half for both directions', () => {
    const offsets = buildOffsets(getContent('major'), 'straight', 1, 'both')
    expect(offsets).toHaveLength(15)
    expect(offsets[0]).toBe(0)
    expect(offsets[offsets.length - 1]).toBe(0)
  })
})

describe('fretboard placement', () => {
  const pbass = getInstrument('pbass')

  it('defaults to a sensible box for C', () => {
    expect(defaultPositionStart(pbass, parseNote('C'))).toBe(2)
  })

  it('places a C major scale inside its position window', () => {
    const def = getExercise('major-scale')!
    const resolved = resolveExercise(def, {
      root: 'C',
      instrument: pbass,
      positionStart: 'auto',
    })
    expect(resolved.events).toHaveLength(15)
    expect(resolved.events[0].note).toBe('C2')
    expect(resolved.events[0].degree).toBe('1')
    expect(resolved.windowStart).toBe(2)
    for (const event of resolved.events) {
      expect(event.fret).toBeGreaterThanOrEqual(2)
      expect(event.fret).toBeLessThanOrEqual(5)
    }
  })

  it('uses 19 frets on the Mustang', () => {
    const mustang = getInstrument('mustang')
    expect(mustang.frets).toBe(19)
    const def = getExercise('major-scale')!
    const resolved = resolveExercise(def, {
      root: 'A',
      instrument: mustang,
      positionStart: 'full',
    })
    for (const event of resolved.events) {
      expect(event.fret).toBeLessThanOrEqual(19)
      expect(event.fret).toBeGreaterThanOrEqual(0)
    }
  })

  it('supports a 5-string low B', () => {
    const five = getInstrument('five-string')
    expect(five.strings[0].name).toBe('B')
    const def = getExercise('major-scale')!
    const resolved = resolveExercise(def, {
      root: 'B',
      instrument: five,
      positionStart: 'auto',
    })
    expect(resolved.events.length).toBe(15)
    expect(resolved.events[0].midi).toBe(23)
  })
})

describe('catalog sanity', () => {
  it('resolves every exercise in every key on every instrument', () => {
    for (const instrument of INSTRUMENTS) {
      for (const exercise of EXERCISES) {
        for (const key of ALL_KEYS) {
          const resolved = resolveExercise(exercise, {
            root: key,
            instrument,
            positionStart: 'auto',
          })
          expect(resolved.events.length).toBeGreaterThan(0)
          for (const event of resolved.events) {
            expect(event.fret).toBeGreaterThanOrEqual(0)
            expect(event.fret).toBeLessThanOrEqual(instrument.frets)
          }
        }
      }
    }
  })
})

describe('playable positions', () => {
  const pbass = getInstrument('pbass')

  it('uses four-fret positions and ordinal labels', () => {
    const windows = positionWindows(pbass)
    expect(windows[0]).toEqual({ start: 0, end: 3 })
    expect(windows[windows.length - 1]).toEqual({ start: 17, end: 20 })
    expect(ordinalPosition(0)).toBe('Open')
    expect(ordinalPosition(2)).toBe('2nd')
    expect(ordinalPosition(14)).toBe('14th')
  })

  it('enumerates the playable C major positions', () => {
    const def = getExercise('major-scale')!
    const oneOctave = playablePositions(def, getContent('major'), 'C', pbass, 1)
    expect(oneOctave.map((anchor) => anchor.positionLabel)).toEqual([
      '2nd',
      '7th',
      '14th',
    ])
    expect(oneOctave.map((anchor) => anchor.startFret)).toEqual([2, 7, 14])
    expect(oneOctave.every((anchor) => anchor.shifts === 0)).toBe(true)

    const twoOctaves = playablePositions(def, getContent('major'), 'C', pbass, 2)
    expect(twoOctaves.map((anchor) => anchor.startFret)).toEqual([2, 7])
    expect(twoOctaves.map((anchor) => anchor.shifts)).toEqual([3, 2])
  })

  it('builds a mirrored two-octave fingering', () => {
    const def = getExercise('major-scale')!
    const anchor = playablePositions(def, getContent('major'), 'C', pbass, 2)[0]
    const resolved = resolveExercise(def, {
      root: 'C',
      instrument: pbass,
      octaves: 2,
      anchor,
    })
    expect(resolved.segments.map((segment) => `${segment.startFret}-${segment.endFret}`)).toEqual([
      '2-5',
      '6-10',
      '10-14',
      '13-17',
    ])
    expect(resolved.events[0]).toMatchObject({ note: 'C2', string: 1, fret: 3 })
    expect(resolved.events[resolved.events.length - 1]).toMatchObject({
      note: 'C2',
      string: 1,
      fret: 3,
    })
    expect(resolved.events[14].note).toBe('C4')

    const ascending = resolved.events.slice(0, 15)
    const descending = resolved.events.slice(15)
    expect(descending.map((event) => `${event.string}:${event.fret}`)).toEqual(
      ascending
        .slice(0, -1)
        .reverse()
        .map((event) => `${event.string}:${event.fret}`),
    )
  })

  it('has at least one playable one-octave position for every key', () => {
    for (const instrument of INSTRUMENTS) {
      for (const key of ALL_KEYS) {
        const anchors = playablePositions(
          getExercise('major-scale')!,
          getContent('major'),
          key,
          instrument,
          1,
        )
        expect(anchors.length).toBeGreaterThan(0)
      }
    }
  })

  it('places every anchored run on the neck', () => {
    for (const instrument of INSTRUMENTS) {
      for (const exercise of EXERCISES.filter((item) => item.family === 'scale')) {
        for (const key of ALL_KEYS) {
          for (const octaves of [1, 2] as const) {
            const anchors = playablePositions(
              exercise,
              getContent(exercise.contentId),
              key,
              instrument,
              octaves,
            )
            for (const anchor of anchors) {
              const resolved = resolveExercise(exercise, {
                root: key,
                instrument,
                octaves,
                anchor,
              })
              expect(resolved.events.length).toBeGreaterThan(0)
              for (const event of resolved.events) {
                expect(event.fret).toBeGreaterThanOrEqual(0)
                expect(event.fret).toBeLessThanOrEqual(instrument.frets)
              }
            }
          }
        }
      }
    }
  })

  it('builds a looping run with bar-aligned cycles', () => {
    const def = getExercise('major-position-run')!
    const positions = playablePositions(def, getContent('major'), 'C', pbass, 1)
    const run = buildRun(def, positions, 'C', pbass, 1, {
      from: 1,
      to: 3,
      passes: 2,
      loop: true,
    })
    expect(run.cycles).toHaveLength(6)
    expect(run.cycles.map((cycle) => cycle.startBeat)).toEqual([0, 8, 16, 24, 32, 40])
    expect(run.totalBeats).toBe(48)
    expect(run.bars).toBe(12)
    expect(runPlaybackNotes(run)).toHaveLength(6 * 15)
    expect(runCycleBoundaries(run)[1]).toEqual({ beat: 8, index: 1 })
    expect(run.config).toMatchObject({ from: 1, to: 3, passes: 2, loop: true })
  })
})
