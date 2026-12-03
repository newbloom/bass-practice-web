import type { ResolvedNote } from '../exercises/types'
import type { Instrument } from '../fretboard/instrument'
import { candidatesFor, fingerFor, placePitches, type PositionWindow } from '../fretboard/place'
import {
  degreeLabel,
  intervalName,
  midiNoteName,
  mod12,
  parseNote,
} from '../theory/notes'
import type { Fill, Pair, Position, Progression } from './types'

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11]
const NOTE_VALUE = 0.5

interface PitchPlacement {
  midi: number
  string: number
  fret: number
}

export function parseMidi(name: string): number {
  const match = /^([A-Ga-g](?:#{1,2}|b{1,2})?)(-?\d+)$/.exec(name.trim())
  if (!match) throw new Error(`Invalid pitch: ${name}`)
  return (Number(match[2]) + 1) * 12 + parseNote(match[1])
}

export function chordRootPc(symbol: string): number {
  const match = /^([A-G][#b]?)/.exec(symbol.trim())
  if (!match) throw new Error(`Invalid chord: ${symbol}`)
  return parseNote(match[1])
}

const CHORD_INTERVALS: Record<string, number[]> = {
  '': [0, 4, 7],
  maj: [0, 4, 7],
  m: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  '7': [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
}

export function chordTonePcs(symbol: string): number[] {
  const match = /^([A-G][#b]?)(.*)$/.exec(symbol.trim())
  if (!match) throw new Error(`Invalid chord: ${symbol}`)
  const rootPc = parseNote(match[1])
  const intervals = CHORD_INTERVALS[match[2]] ?? CHORD_INTERVALS['']
  return intervals.map((interval) => mod12(rootPc + interval))
}

function scalePitches(lo: number, hi: number, instrument: Instrument, window: PositionWindow): number[] {
  const pitches: number[] = []
  for (let midi = lo; midi <= hi; midi++) {
    if (!MAJOR_SCALE.includes(mod12(midi))) continue
    if (candidatesFor(midi, instrument, window).length === 0) continue
    pitches.push(midi)
  }
  return pitches
}

function toEvents(
  placed: PitchPlacement[],
  options: {
    rootPc: number
    instrument: Instrument
    window: PositionWindow
    stretchFret?: number
    startBeat?: number
    segmentIndex?: number
  },
): ResolvedNote[] {
  const startBeat = options.startBeat ?? 0
  return placed.map((note, index) => {
    const beat = startBeat + index * NOTE_VALUE
    const rootOffset = mod12(note.midi - options.rootPc)
    return {
      midi: note.midi,
      note: midiNoteName(note.midi),
      pc: mod12(note.midi),
      rootOffset,
      degree: degreeLabel(rootOffset),
      interval: intervalName(rootOffset),
      string: note.string,
      fret: note.fret,
      finger: fingerFor(note.fret, options.window),
      stretch: options.stretchFret !== undefined && note.fret === options.stretchFret,
      segmentIndex: options.segmentIndex ?? 0,
      beat,
      durationBeats: NOTE_VALUE,
      bar: Math.floor(beat / 4),
      beatInBar: beat % 4,
    }
  })
}

function placeWithin(
  pitches: number[],
  instrument: Instrument,
  window: PositionWindow,
  options: { avoidOpen?: boolean } = {},
): PitchPlacement[] {
  return placePitches(pitches, instrument, window, options).map((note) => ({
    midi: note.midi,
    string: note.string,
    fret: note.fret,
  }))
}

export function positionWindowFor(position: Position): PositionWindow {
  return { start: position.box[0], end: position.box[1] }
}

/** Scale tones for a position shape, ascending and optionally back down. */
export function positionEvents(
  position: Position,
  instrument: Instrument,
  direction: 'asc' | 'both' = 'both',
): ResolvedNote[] {
  const window = positionWindowFor(position)
  const lowestRoot = position.roots
    .map((root) => parseMidi(root.note))
    .sort((a, b) => a - b)[0]
  const lo = Math.max(24, (lowestRoot ?? 36) - 12)
  const hi = Math.min(72, (lowestRoot ?? 36) + 24)
  const pitches = scalePitches(lo, hi, instrument, window)
  const ordered = direction === 'both' ? [...pitches, ...pitches.slice(0, -1).reverse()] : pitches
  const placed = placeWithin(ordered, instrument, window)
  return toEvents(placed, {
    rootPc: 0,
    instrument,
    window,
    stretchFret: position.stretch,
  })
}

/** Pair exercise: one shape up, the other shape back down (or the reverse). */
export function pairEvents(
  pair: Pair,
  lower: Position,
  upper: Position,
  instrument: Instrument,
  direction: 'up-down' | 'down-up',
): ResolvedNote[] {
  const lowMidi = parseMidi(pair.range[0])
  const highMidi = parseMidi(pair.range[1])
  const lowerWindow = positionWindowFor(lower)
  const upperWindow = positionWindowFor(upper)
  const pitches = scalePitches(
    Math.min(lowMidi, highMidi),
    Math.max(lowMidi, highMidi),
    instrument,
    { start: Math.min(lowerWindow.start, upperWindow.start), end: Math.max(lowerWindow.end, upperWindow.end) },
  )
  if (pitches.length === 0) return []

  const ascending = pitches
  const descending = [...pitches].reverse()
  const lowerRun = direction === 'up-down' ? ascending : descending
  const upperRun = (direction === 'up-down' ? descending : ascending).slice(1)

  const firstHalf = toEvents(placeWithin(lowerRun, instrument, lowerWindow), {
    rootPc: 0,
    instrument,
    window: lowerWindow,
    stretchFret: lower.stretch,
    segmentIndex: 0,
  })
  const secondHalf = toEvents(placeWithin(upperRun, instrument, upperWindow), {
    rootPc: 0,
    instrument,
    window: upperWindow,
    stretchFret: upper.stretch,
    startBeat: firstHalf.length * NOTE_VALUE,
    segmentIndex: 1,
  })
  return [...firstHalf, ...secondHalf]
}

function chooseFillRootMidi(
  rootPc: number,
  degrees: number[],
  box: PositionWindow,
  instrument: Instrument,
  targetFret: number,
  avoidOpen: boolean,
): number {
  let best: { rootMidi: number; score: number; averageFret: number } | null = null
  for (let rootMidi = 28; rootMidi <= 60; rootMidi++) {
    if (mod12(rootMidi) !== rootPc) continue
    const pitches = degrees.map((degree) => rootMidi + degree)
    if (!pitches.every((midi) => candidatesFor(midi, instrument, box).length > 0)) continue
    const frets = placePitches(pitches, instrument, box, { avoidOpen }).map((note) => note.fret)
    const averageFret = frets.reduce((sum, fret) => sum + fret, 0) / frets.length
    const span = Math.max(...frets) - Math.min(...frets)
    const distance = Math.abs(averageFret - targetFret)
    const score = span * 2 + distance
    if (!best || score < best.score || (score === best.score && averageFret < best.averageFret)) {
      best = { rootMidi, score, averageFret }
    }
  }
  return best?.rootMidi ?? 36 + rootPc
}

export interface FillResult {
  events: ResolvedNote[]
  totalBeats: number
  bars: number
  resolves: boolean
  key: string
}

/** Expand a fill's chord/degree grid into placed tab notes. */
export function fillEvents(
  fill: Fill,
  progression: Progression,
  keyName: string,
  positions: Map<string, Position>,
  instrument: Instrument,
): FillResult | null {
  const key = progression.keys.find((candidate) => candidate.key === keyName) ?? progression.keys[0]
  if (!key) return null

  const startPosition = positions.get(fill.startPosition)
  const fillBox: PositionWindow = startPosition
    ? {
        start: Math.max(0, startPosition.box[0] - 2),
        end: Math.min(instrument.frets, startPosition.box[1] + 3),
      }
    : { start: 0, end: instrument.frets }
  const targetFret = startPosition
    ? (startPosition.core[0] + startPosition.core[1]) / 2
    : fillBox.start
  const avoidOpen = startPosition ? !startPosition.openStrings : false

  const groupNotes = fill.groups.map((group) => {
    const symbol = key.chords[group.chord % key.chords.length]
    const rootPc = chordRootPc(symbol)
    const rootMidi = chooseFillRootMidi(rootPc, group.degrees, fillBox, instrument, targetFret, avoidOpen)
    return { rootPc, pitches: group.degrees.map((degree) => rootMidi + degree) }
  })

  const allPitches = groupNotes.flatMap((group) => group.pitches)
  const placed = placeWithin(allPitches, instrument, fillBox, { avoidOpen })

  const events: ResolvedNote[] = []
  let offset = 0
  groupNotes.forEach((group, groupIndex) => {
    const groupPlaced = placed.slice(offset, offset + group.pitches.length)
    offset += group.pitches.length
    events.push(
      ...toEvents(groupPlaced, {
        rootPc: group.rootPc,
        instrument,
        window: fillBox,
        stretchFret: startPosition?.stretch,
        startBeat: groupIndex * (group.pitches.length * NOTE_VALUE),
        segmentIndex: 0,
      }),
    )
  })

  const last = events[events.length - 1]
  const targetPcs = chordTonePcs(fill.target)
  const resolves = Boolean(last && targetPcs.includes(last.pc))
  const totalBeats = Math.max(events.length * NOTE_VALUE, fill.bars * 4)

  return { events, totalBeats, bars: Math.max(fill.bars, Math.ceil(totalBeats / 4)), resolves, key: key.key }
}

export function eventsToBands(events: ResolvedNote[], lower: Position, upper?: Position) {
  const bands = [
    { startFret: lower.box[0], endFret: lower.box[1], label: lower.shortName, active: true },
  ]
  if (upper) {
    bands.push({ startFret: upper.box[0], endFret: upper.box[1], label: upper.shortName, active: false })
  }
  return bands
}

export function totalBars(events: ResolvedNote[]): number {
  if (events.length === 0) return 1
  return Math.max(1, Math.ceil((events[events.length - 1].beat + NOTE_VALUE) / 4))
}
