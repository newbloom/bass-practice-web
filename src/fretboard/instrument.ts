export interface BassString {
  /** Display name, e.g. "E" */
  name: string
  /** Open-string MIDI note number. */
  midi: number
}

export interface Instrument {
  id: string
  name: string
  scaleLength: string
  frets: number
  /** Ordered low string -> high string. */
  strings: BassString[]
}

export const DEFAULT_FRETS = 20
/** A hand position spans four frets, with an optional fifth-fret stretch. */
export const POSITION_SPAN = 4

const EADG: BassString[] = [
  { name: 'E', midi: 28 },
  { name: 'A', midi: 33 },
  { name: 'D', midi: 38 },
  { name: 'G', midi: 43 },
]

const BEADG: BassString[] = [{ name: 'B', midi: 23 }, ...EADG]

export const INSTRUMENTS: Instrument[] = [
  {
    id: 'pbass',
    name: 'P Bass',
    scaleLength: '34" long scale',
    frets: DEFAULT_FRETS,
    strings: EADG,
  },
  {
    id: 'mustang',
    name: 'Mustang Bass',
    scaleLength: '30" short scale',
    frets: 19,
    strings: EADG,
  },
  {
    id: 'five-string',
    name: '5-String (low B)',
    scaleLength: '34" long scale',
    frets: DEFAULT_FRETS,
    strings: BEADG,
  },
]

export const DEFAULT_INSTRUMENT_ID = 'pbass'

export function getInstrument(id: string): Instrument {
  return INSTRUMENTS.find((i) => i.id === id) ?? INSTRUMENTS[0]
}

/** Lowest open string MIDI number. */
export function lowestMidi(instrument: Instrument): number {
  return Math.min(...instrument.strings.map((s) => s.midi))
}

/** Fret that produces `midi` on string `stringIndex`, or null. */
export function fretFor(
  instrument: Instrument,
  stringIndex: number,
  midi: number,
): number | null {
  const open = instrument.strings[stringIndex]?.midi
  if (open === undefined) return null
  const fret = midi - open
  if (fret < 0 || fret > instrument.frets) return null
  return fret
}
