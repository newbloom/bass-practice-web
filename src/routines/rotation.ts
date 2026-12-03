import { ROUTINES } from './data'
import type { RotationEntry } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

/** 1-based day in the ten-day cycle. Day 1 before the rotation starts. */
export function rotationDay(startedAt: string | null, now = new Date()): number {
  if (!startedAt) return 1
  const start = startOfDay(new Date(`${startedAt}T00:00:00`))
  const today = startOfDay(now)
  const elapsed = Math.max(0, Math.floor((today - start) / DAY_MS))
  return (elapsed % ROUTINES.cycle.length) + 1
}

export function rotationEntry(day: number): RotationEntry {
  return ROUTINES.cycle.find((entry) => entry.day === day) ?? ROUTINES.cycle[0]
}

export function todayEntry(startedAt: string | null, now = new Date()): RotationEntry {
  return rotationEntry(rotationDay(startedAt, now))
}

export function upcomingEntries(day: number, count: number): RotationEntry[] {
  const size = ROUTINES.cycle.length
  return Array.from({ length: count }, (_, index) => rotationEntry(((day - 1 + index + 1) % size) + 1))
}

export function fillWeek(startedAt: string | null, now = new Date()): number {
  if (!startedAt) return 1
  const start = startOfDay(new Date(`${startedAt}T00:00:00`))
  const today = startOfDay(now)
  const weeks = Math.floor((today - start) / (7 * DAY_MS))
  return (weeks % ROUTINES.fillRotation.length) + 1
}

export function todayIso(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function nextTempo(rung: number): number | null {
  const index = ROUTINES.tempoLadder.indexOf(rung)
  if (index === -1) return ROUTINES.tempoLadder[0]
  return ROUTINES.tempoLadder[index + 1] ?? null
}

export function previousTempo(rung: number): number | null {
  const index = ROUTINES.tempoLadder.indexOf(rung)
  if (index <= 0) return null
  return ROUTINES.tempoLadder[index - 1]
}
