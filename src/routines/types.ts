export interface PositionRoot {
  note: string
  string: string
  fret: number
}

export interface Position {
  id: string
  number: number
  shape: string
  name: string
  shortName: string
  /** Inclusive fret range for the shape. */
  box: [number, number]
  core: [number, number]
  stretch: number
  openStrings: boolean
  roots: PositionRoot[]
  character: string
  mustang: string
  pair: string
}

export interface Pair {
  id: string
  lower: string
  upper: string
  range: [string, string]
  pivotUp: string
  pivotDown: string
  name: string
  description: string
  shiftNote: string
}

export interface ProgressionKey {
  key: string
  chords: string[]
}

export interface Progression {
  id: string
  name: string
  roman: string
  display: string
  scale: string
  keys: ProgressionKey[]
  songs: string[]
  description: string
  fills: string[]
}

export interface FillGroup {
  /** Index into the progression key's chord list. */
  chord: number
  /** Semitone offsets above the chord root. */
  degrees: number[]
}

export interface Fill {
  id: string
  progressionId: string
  name: string
  key: string
  bars: number
  startPosition: string
  target: string
  description: string
  groups: FillGroup[]
  variation: string
}

export interface SessionBlock {
  name: string
  minutes: number
  detail: string
}

export interface SessionTemplate {
  singleDayMinutes: number
  pairDayMinutes: number
  blocks: SessionBlock[]
  pairBlocks: SessionBlock[]
  shortSession: string
  longSession: string
}

export interface RotationEntry {
  day: number
  type: 'position' | 'pair'
  focus: string
  fillProgression: string
}

export interface FillRotationEntry {
  week: number
  progressionId: string
  focus: string
}

export interface RoutineData {
  session: SessionTemplate
  cycle: RotationEntry[]
  fillRotation: FillRotationEntry[]
  tempoLadder: number[]
  tempoRule: string
  instruments: { id: string; name: string; frets: number; scale: string }[]
}

export type PairDirection = 'up-down' | 'down-up'
