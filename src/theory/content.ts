export type ContentKind = 'scale' | 'chord'

export interface ContentDef {
  id: string
  name: string
  kind: ContentKind
  /** Semitones above the root, first element always 0. */
  intervals: number[]
}

export const SCALES: ContentDef[] = [
  { id: 'major', name: 'Major', kind: 'scale', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'natural-minor', name: 'Natural Minor', kind: 'scale', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'harmonic-minor', name: 'Harmonic Minor', kind: 'scale', intervals: [0, 2, 3, 5, 7, 8, 11] },
  { id: 'dorian', name: 'Dorian', kind: 'scale', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: 'phrygian', name: 'Phrygian', kind: 'scale', intervals: [0, 1, 3, 5, 7, 8, 10] },
  { id: 'lydian', name: 'Lydian', kind: 'scale', intervals: [0, 2, 4, 6, 7, 9, 11] },
  { id: 'mixolydian', name: 'Mixolydian', kind: 'scale', intervals: [0, 2, 4, 5, 7, 9, 10] },
  { id: 'locrian', name: 'Locrian', kind: 'scale', intervals: [0, 1, 3, 5, 6, 8, 10] },
  { id: 'major-pentatonic', name: 'Major Pentatonic', kind: 'scale', intervals: [0, 2, 4, 7, 9] },
  { id: 'minor-pentatonic', name: 'Minor Pentatonic', kind: 'scale', intervals: [0, 3, 5, 7, 10] },
  { id: 'blues', name: 'Blues', kind: 'scale', intervals: [0, 3, 5, 6, 7, 10] },
  { id: 'chromatic', name: 'Chromatic', kind: 'scale', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
]

export const CHORDS: ContentDef[] = [
  { id: 'maj', name: 'Major Triad', kind: 'chord', intervals: [0, 4, 7] },
  { id: 'min', name: 'Minor Triad', kind: 'chord', intervals: [0, 3, 7] },
  { id: 'dim', name: 'Diminished Triad', kind: 'chord', intervals: [0, 3, 6] },
  { id: 'aug', name: 'Augmented Triad', kind: 'chord', intervals: [0, 4, 8] },
  { id: 'maj7', name: 'Major 7th', kind: 'chord', intervals: [0, 4, 7, 11] },
  { id: 'min7', name: 'Minor 7th', kind: 'chord', intervals: [0, 3, 7, 10] },
  { id: 'dom7', name: 'Dominant 7th', kind: 'chord', intervals: [0, 4, 7, 10] },
  { id: 'm7b5', name: 'Half-Diminished 7th', kind: 'chord', intervals: [0, 3, 6, 10] },
  { id: 'dim7', name: 'Diminished 7th', kind: 'chord', intervals: [0, 3, 6, 9] },
  { id: 'aug7', name: 'Augmented 7th', kind: 'chord', intervals: [0, 4, 8, 10] },
]

export const CONTENT: Record<string, ContentDef> = Object.fromEntries(
  [...SCALES, ...CHORDS].map((c) => [c.id, c]),
)

export function getContent(id: string): ContentDef {
  const content = CONTENT[id]
  if (!content) throw new Error(`Unknown content: ${id}`)
  return content
}
