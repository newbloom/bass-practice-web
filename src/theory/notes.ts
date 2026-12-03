export type PitchClass = number // 0..11, C = 0

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11]

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

export const ALL_KEYS = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const

export type KeyName = (typeof ALL_KEYS)[number]

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12
}

/** Parse a note name such as C, F#, Bb, or C## into a pitch class. */
export function parseNote(name: string): PitchClass {
  const match = /^([A-Ga-g])(#{1,2}|b{1,2})?$/.exec(name.trim())
  if (!match) throw new Error(`Invalid note name: ${name}`)
  const letter = match[1].toUpperCase()
  let pc = LETTER_PC[LETTERS.indexOf(letter)]
  const accidental = match[2] ?? ''
  for (const ch of accidental) pc += ch === '#' ? 1 : -1
  return mod12(pc)
}

export function prefersFlats(keyName: string): boolean {
  return keyName.includes('b')
}

/** Spelled note name for a pitch class. */
export function pcName(pc: number, preferFlat = false): string {
  return (preferFlat ? FLAT_NAMES : SHARP_NAMES)[mod12(pc)]
}

/** Note name with octave, e.g. "E2". Uses MIDI where C4 = 60. */
export function midiNoteName(midi: number, preferFlat = false): string {
  const pc = mod12(midi)
  const octave = Math.floor(midi / 12) - 1
  return `${pcName(pc, preferFlat)}${octave}`
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

const INTERVAL_LABELS = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7']

/** Scale-degree style label for a semitone distance from the root. */
export function degreeLabel(semitones: number): string {
  return INTERVAL_LABELS[mod12(semitones)]
}

const INTERVAL_NAMES = [
  'unison',
  'minor 2nd',
  'major 2nd',
  'minor 3rd',
  'major 3rd',
  'perfect 4th',
  'tritone',
  'perfect 5th',
  'minor 6th',
  'major 6th',
  'minor 7th',
  'major 7th',
]

export function intervalName(semitones: number): string {
  return INTERVAL_NAMES[mod12(semitones)]
}

const SHORT_INTERVALS = ['1', 'm2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7']

/** Compact interval label, e.g. "M3" or "P5". */
export function intervalShort(semitones: number): string {
  return SHORT_INTERVALS[mod12(semitones)]
}
