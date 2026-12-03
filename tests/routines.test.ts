import { describe, expect, it } from 'vitest'
import {
  ALL_POSITIONS,
  FILLS,
  PAIRS,
  PROGRESSIONS,
  getPosition,
} from '../src/routines/data'
import {
  fillEvents,
  pairEvents,
  positionEvents,
  positionWindowFor,
} from '../src/routines/build'
import { getInstrument } from '../src/fretboard/instrument'
import { rotationDay } from '../src/routines/rotation'

const positionMap = new Map(ALL_POSITIONS.map((position) => [position.id, position]))
const pbass = getInstrument('pbass')
const mustang = getInstrument('mustang')

describe('routine positions', () => {
  for (const position of ALL_POSITIONS) {
    it(`${position.id} stays inside its box on P Bass`, () => {
      const events = positionEvents(position, pbass)
      expect(events.length).toBeGreaterThan(0)
      for (const event of events) {
        expect(event.fret).toBeGreaterThanOrEqual(position.box[0])
        expect(event.fret).toBeLessThanOrEqual(position.box[1])
      }
    })
  }

  it('high positions fit the Mustang or degrade gracefully', () => {
    for (const position of ALL_POSITIONS) {
      const events = positionEvents(position, mustang)
      for (const event of events) {
        expect(event.fret).toBeLessThanOrEqual(mustang.frets)
      }
    }
  })
})

describe('pairs', () => {
  for (const pair of PAIRS) {
    it(`${pair.id} uses two segments and reaches the pivot`, () => {
      const lower = getPosition(pair.lower)
      const upper = getPosition(pair.upper)
      expect(lower).toBeDefined()
      expect(upper).toBeDefined()
      if (!lower || !upper) return

      for (const direction of ['up-down', 'down-up'] as const) {
        const events = pairEvents(pair, lower, upper, pbass, direction)
        expect(events.length).toBeGreaterThan(2)
        expect(new Set(events.map((event) => event.segmentIndex))).toEqual(new Set([0, 1]))
      }
    })
  }
})

describe('fills', () => {
  for (const fill of FILLS) {
    it(`${fill.id} resolves in its authored key`, () => {
      const progression = PROGRESSIONS.find((candidate) => candidate.id === fill.progressionId)
      expect(progression).toBeDefined()
      if (!progression) return
      const result = fillEvents(fill, progression, fill.key, positionMap, pbass)
      expect(result).not.toBeNull()
      expect(result?.events.length).toBe(16)
      expect(result?.resolves).toBe(true)
    })
  }

  it('every fill tab sits within the expanded start box', () => {
    for (const fill of FILLS) {
      const progression = PROGRESSIONS.find((candidate) => candidate.id === fill.progressionId)
      const position = getPosition(fill.startPosition)
      if (!progression || !position) continue
      const result = fillEvents(fill, progression, fill.key, positionMap, pbass)
      const window = positionWindowFor(position)
      for (const event of result?.events ?? []) {
        expect(event.fret).toBeGreaterThanOrEqual(Math.max(0, window.start - 2))
        expect(event.fret).toBeLessThanOrEqual(Math.min(pbass.frets, window.end + 3))
      }
    }
  })
})

describe('rotation', () => {
  const today = new Date('2026-12-03T12:00:00')

  it('starts at day 1', () => {
    expect(rotationDay(null, today)).toBe(1)
  })

  it('advances one day at a time and wraps after ten', () => {
    expect(rotationDay('2026-12-03', today)).toBe(1)
    expect(rotationDay('2026-12-02', today)).toBe(2)
    expect(rotationDay('2026-11-24', today)).toBe(10)
    expect(rotationDay('2026-11-23', today)).toBe(1)
  })
})
