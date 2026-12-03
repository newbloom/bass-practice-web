import positionsJson from '../../practice-routines/data/positions.json'
import pairsJson from '../../practice-routines/data/pairs.json'
import progressionsJson from '../../practice-routines/data/progressions.json'
import fillsJson from '../../practice-routines/data/fills.json'
import routinesJson from '../../practice-routines/data/routines.json'
import type { Fill, Pair, Position, Progression, RoutineData } from './types'

interface PositionsFile {
  referenceKey: string
  system: string
  numbering: string
  positions: Position[]
  upperPositions: Position[]
}

const positionsFile = positionsJson as unknown as PositionsFile
const pairsFile = pairsJson as unknown as { referenceKey: string; pairs: Pair[] }
const progressionsFile = progressionsJson as unknown as {
  note: string
  progressions: Progression[]
}
const fillsFile = fillsJson as unknown as { note: string; fills: Fill[] }
const routinesFile = routinesJson as unknown as RoutineData

export const REFERENCE_KEY = positionsFile.referenceKey
export const POSITION_SYSTEM = positionsFile.system

export const POSITIONS: Position[] = positionsFile.positions
export const UPPER_POSITIONS: Position[] = positionsFile.upperPositions
export const ALL_POSITIONS: Position[] = [...POSITIONS, ...UPPER_POSITIONS]

export const PAIRS: Pair[] = pairsFile.pairs
export const PROGRESSIONS: Progression[] = progressionsFile.progressions
export const FILLS: Fill[] = fillsFile.fills
export const ROUTINES: RoutineData = routinesFile

const positionMap = new Map(ALL_POSITIONS.map((position) => [position.id, position]))
const pairMap = new Map(PAIRS.map((pair) => [pair.id, pair]))
const progressionMap = new Map(
  PROGRESSIONS.map((progression) => [progression.id, progression]),
)
const fillMap = new Map(FILLS.map((fill) => [fill.id, fill]))

export function getPosition(id: string): Position | undefined {
  return positionMap.get(id)
}

export function getPair(id: string): Pair | undefined {
  return pairMap.get(id)
}

export function getProgression(id: string): Progression | undefined {
  return progressionMap.get(id)
}

export function getFill(id: string): Fill | undefined {
  return fillMap.get(id)
}

export function fillsForProgression(progressionId: string): Fill[] {
  return FILLS.filter((fill) => fill.progressionId === progressionId)
}

export function focusLabel(entry: { type: 'position' | 'pair'; focus: string }): string {
  if (entry.type === 'position') {
    return getPosition(entry.focus)?.shortName ?? entry.focus
  }
  return getPair(entry.focus)?.name ?? entry.focus
}

export function focusHref(entry: { type: 'position' | 'pair'; focus: string }): string {
  return entry.type === 'position' ? `/positions/${entry.focus}` : `/pairs/${entry.focus}`
}
