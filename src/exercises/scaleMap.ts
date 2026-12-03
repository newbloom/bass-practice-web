import type { Instrument } from '../fretboard/instrument'
import { degreeLabel, midiNoteName, mod12, parseNote } from '../theory/notes'
import type { ContentDef } from '../theory/content'

export interface MapNote {
  midi: number
  /** Index into instrument.strings, low -> high. */
  string: number
  fret: number
  pc: number
  note: string
  /** Semitones above the map root. */
  rootOffset: number
  degree: string
  isRoot: boolean
}

/** Every playable location of every scale tone in the fret range. */
export function buildScaleMap(
  rootPc: number,
  intervals: number[],
  instrument: Instrument,
  from = 0,
  to = instrument.frets,
): MapNote[] {
  const pcs = new Set(intervals.map((interval) => mod12(rootPc + interval)))
  const notes: MapNote[] = []
  const start = Math.max(0, from)
  const end = Math.min(instrument.frets, to)

  instrument.strings.forEach((string, stringIndex) => {
    for (let fret = start; fret <= end; fret++) {
      const midi = string.midi + fret
      if (!pcs.has(mod12(midi))) continue
      const rootOffset = mod12(midi - rootPc)
      notes.push({
        midi,
        string: stringIndex,
        fret,
        pc: mod12(midi),
        note: midiNoteName(midi),
        rootOffset,
        degree: degreeLabel(rootOffset),
        isRoot: rootOffset === 0,
      })
    }
  })

  return notes
}

export function buildMapForContent(
  root: string,
  content: ContentDef,
  instrument: Instrument,
): MapNote[] {
  return buildScaleMap(parseNote(root), content.intervals, instrument)
}

/** Progression scale names to content ids. */
const SCALE_ALIASES: Record<string, string> = {
  major: 'major',
  naturalMinor: 'natural-minor',
  natural_minor: 'natural-minor',
  minor: 'natural-minor',
  mixolydian: 'mixolydian',
  dorian: 'dorian',
  harmonicMinor: 'harmonic-minor',
}

export function scaleContentId(scaleName: string): string {
  return SCALE_ALIASES[scaleName] ?? scaleName
}

/** Key labels such as "Em" or "C#" resolve to the tonic pitch class. */
export function keyRootPc(key: string): number {
  const match = /^([A-G][#b]?)/.exec(key.trim())
  if (!match) throw new Error(`Invalid key: ${key}`)
  return parseNote(match[1])
}
