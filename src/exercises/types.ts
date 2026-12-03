import type { ContentDef } from '../theory/content'
import type { PositionAnchor } from './positions'

export type Family = 'scale' | 'triad' | 'arpeggio' | 'interval' | 'pattern'
export type Direction = 'asc' | 'desc' | 'both'
export type PatternId =
  | 'straight'
  | 'thirds'
  | 'fourths'
  | 'fifths'
  | 'sixths'
  | 'sevenths'
  | 'octaves'
  | 'seq1234'
  | 'seq1324'
  | 'inversions'

export type Octaves = 1 | 2

export interface RunConfig {
  /** 1-based index into the playable-position list. */
  from: number
  /** 1-based, inclusive. */
  to: number
  passes: number
  loop: boolean
}

export interface ExerciseDef {
  id: string
  name: string
  family: Family
  contentId: string
  pattern: PatternId
  octaves: Octaves
  direction: Direction
  description: string
  /** Open this exercise in position-run mode. */
  run?: Partial<RunConfig>
}

export interface ResolvedNote {
  midi: number
  note: string
  pc: number
  /** Semitones above the exercise root. */
  rootOffset: number
  /** Scale-degree label relative to the root, e.g. "b3". */
  degree: string
  /** Interval name relative to the root, e.g. "minor 3rd". */
  interval: string
  string: number
  fret: number
  finger: 1 | 2 | 3 | 4
  /** True when the note sits on the fifth-fret stretch. */
  stretch: boolean
  /** Which placement segment the note belongs to. */
  segmentIndex: number
  /** Beat position from the start of the exercise. */
  beat: number
  durationBeats: number
  bar: number
  beatInBar: number
}

export interface ResolvedSegment {
  startFret: number
  endFret: number
  startBeat: number
  noteIndices: number[]
  stretchIndices: number[]
}

export interface ResolvedExercise {
  def: ExerciseDef
  content: ContentDef
  root: string
  rootPc: number
  rootMidi: number
  preferFlat: boolean
  instrumentId: string
  anchor?: PositionAnchor
  windowStart: number
  windowEnd: number
  events: ResolvedNote[]
  segments: ResolvedSegment[]
  totalBeats: number
  bars: number
}

export interface RunCycle {
  index: number
  positionIndex: number
  pass: number
  startBeat: number
  durationBeats: number
  anchor: PositionAnchor
  events: ResolvedNote[]
  segments: ResolvedSegment[]
}

export interface ResolvedRun {
  def: ExerciseDef
  content: ContentDef
  root: string
  instrumentId: string
  positions: PositionAnchor[]
  config: RunConfig
  cycles: RunCycle[]
  totalBeats: number
  bars: number
}

export const FAMILY_LABELS: Record<Family, string> = {
  scale: 'Scales',
  triad: 'Triads',
  arpeggio: 'Arpeggios',
  interval: 'Intervals',
  pattern: 'Patterns',
}

export const PATTERN_LABELS: Record<PatternId, string> = {
  straight: 'Straight',
  thirds: 'in 3rds',
  fourths: 'in 4ths',
  fifths: 'in 5ths',
  sixths: 'in 6ths',
  sevenths: 'in 7ths',
  octaves: 'in octaves',
  seq1234: '1-2-3-4 sequence',
  seq1324: '1-3-2-4 sequence',
  inversions: 'Inversions',
}
