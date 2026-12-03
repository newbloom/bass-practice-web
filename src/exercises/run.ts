import type { Instrument } from '../fretboard/instrument'
import { getContent } from '../theory/content'
import { resolveExercise } from './engine'
import type { PositionAnchor } from './positions'
import type {
  ExerciseDef,
  Octaves,
  ResolvedRun,
  RunConfig,
  RunCycle,
} from './types'

/**
 * Build a looping position drill: each selected position plays its run a set
 * number of times, then the next position begins. Cycles are bar-aligned so
 * the metronome and wrap stay musical.
 */
export function buildRun(
  def: ExerciseDef,
  positions: PositionAnchor[],
  root: string,
  instrument: Instrument,
  octaves: Octaves,
  config: RunConfig,
): ResolvedRun {
  const from = Math.max(1, Math.min(config.from, Math.max(1, positions.length)))
  const to = Math.max(from, Math.min(config.to, Math.max(from, positions.length)))
  const selected = positions.slice(from - 1, to)
  const passes = Math.max(1, Math.min(8, Math.round(config.passes)))

  const cycles: RunCycle[] = []
  let startBeat = 0
  let cycleIndex = 0

  for (const anchor of selected) {
    const resolved = resolveExercise(def, {
      root,
      instrument,
      octaves,
      anchor,
    })
    const durationBeats = Math.ceil(resolved.totalBeats / 4) * 4
    for (let pass = 0; pass < passes; pass++) {
      cycles.push({
        index: cycleIndex++,
        positionIndex: anchor.index,
        pass,
        startBeat,
        durationBeats,
        anchor,
        events: resolved.events,
        segments: resolved.segments,
      })
      startBeat += durationBeats
    }
  }

  return {
    def,
    content: getContent(def.contentId),
    root,
    instrumentId: instrument.id,
    positions: selected,
    config: { ...config, from, to, passes, loop: config.loop },
    cycles,
    totalBeats: startBeat,
    bars: Math.max(1, Math.ceil(startBeat / 4)),
  }
}

/** Flatten a run into absolute-beat notes for playback. */
export function runPlaybackNotes(run: ResolvedRun) {
  return run.cycles.flatMap((cycle) =>
    cycle.events.map((event) => ({
      midi: event.midi,
      beat: event.beat + cycle.startBeat,
      durationBeats: event.durationBeats,
    })),
  )
}

/** Cycle boundaries for syncing the UI with playback. */
export function runCycleBoundaries(run: ResolvedRun) {
  return run.cycles.map((cycle) => ({ beat: cycle.startBeat, index: cycle.index }))
}
