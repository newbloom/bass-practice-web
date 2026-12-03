import { planFingering, type PlannedNote } from '../fretboard/fingering'
import { lowestMidi, type Instrument } from '../fretboard/instrument'
import {
  defaultPositionStart,
  fingerFor,
  placePitches,
  positionWindow,
  type PositionWindow,
} from '../fretboard/place'
import { getContent } from '../theory/content'
import {
  degreeLabel,
  intervalName,
  midiNoteName,
  mod12,
  parseNote,
  prefersFlats,
} from '../theory/notes'
import { buildOffsets } from './patterns'
import { getFingeringOverride } from './overrides'
import type { PositionAnchor } from './positions'
import type {
  ExerciseDef,
  Octaves,
  ResolvedExercise,
  ResolvedNote,
  ResolvedSegment,
} from './types'

export interface ResolveOptions {
  root: string
  instrument: Instrument
  octaves?: Octaves
  /** Start the run from a specific root position (scales). */
  anchor?: PositionAnchor
  /** Hand position for non-anchored exercises. */
  positionStart?: number | 'full' | 'auto'
  noteValueBeats?: number
  /** Override the shift budget for two-octave anchored runs. */
  maxShifts?: number
}

interface Placement {
  midi: number
  string: number
  fret: number
  stretch: boolean
}

/** Lowest pitch with this pitch class that is playable on the instrument. */
function rootMidiFor(pc: number, instrument: Instrument): number {
  let midi = lowestMidi(instrument)
  while (mod12(midi) !== mod12(pc)) midi++
  return midi
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Mirror an ascending placement sequence into the requested direction.
 * Descending runs retrace the ascending fingering in reverse, which keeps
 * up-and-down exercises on the same positions.
 */
function applyDirection<T>(ascending: T[], direction: ExerciseDef['direction']): T[] {
  if (direction === 'asc') return ascending
  if (direction === 'desc') return [...ascending].reverse()
  if (ascending.length === 0) return []
  return [...ascending, ...ascending.slice(0, -1).reverse()]
}

export function resolveExercise(
  def: ExerciseDef,
  options: ResolveOptions,
): ResolvedExercise {
  const { instrument } = options
  const content = getContent(def.contentId)
  const rootPc = parseNote(options.root)
  const preferFlat = prefersFlats(options.root)
  const octaves: Octaves = options.octaves ?? def.octaves
  const noteValueBeats = options.noteValueBeats ?? 0.5

  const ascendingOffsets = buildOffsets(content, def.pattern, octaves, 'asc')
  const fullOffsets = buildOffsets(content, def.pattern, octaves, def.direction)

  let rootMidi: number
  let ascendingPlacements: Placement[]
  let ascendingSegmentIndex: number[]

  if (options.anchor) {
    const anchor = options.anchor
    rootMidi = anchor.midi
    const pitches = ascendingOffsets.map((offset) => rootMidi + offset)

    const override = getFingeringOverride(
      def.id,
      options.root,
      octaves,
      anchor.signature,
    )
    if (
      override &&
      override.notes.length === ascendingOffsets.length &&
      override.segmentIndex.length === ascendingOffsets.length
    ) {
      const valid = override.notes.every((note, index) => {
        const string = instrument.strings[note.string]
        return (
          string !== undefined &&
          string.midi + note.fret === rootMidi + ascendingOffsets[index] &&
          note.fret >= 0 &&
          note.fret <= instrument.frets
        )
      })
      if (valid) {
        ascendingPlacements = override.notes.map((note, index) => ({
          midi: rootMidi + ascendingOffsets[index],
          string: note.string,
          fret: note.fret,
          stretch:
            note.fret >
            (override.segments[override.segmentIndex[index]]?.startFret ?? 0) + 3,
        }))
        ascendingSegmentIndex = override.segmentIndex.slice()
        const overridePlan = {
          segments: override.segments.map((segment, segmentIndex) => ({
            startFret: segment.startFret,
            endFret: segment.endFret,
            noteIndices: override.segmentIndex
              .map((value, index) => (value === segmentIndex ? index : -1))
              .filter((index) => index >= 0),
            stretchIndices: [] as number[],
          })),
        }
        return assemble(
          def,
          content,
          options.root,
          rootPc,
          rootMidi,
          preferFlat,
          instrument,
          anchor,
          overridePlan,
          ascendingPlacements,
          ascendingSegmentIndex,
          ascendingOffsets,
          fullOffsets,
          noteValueBeats,
        )
      }
    }

    const maxShifts = options.maxShifts ?? (octaves === 1 ? 0 : 3)
    const plan = planFingering(pitches, instrument, {
      startFret: anchor.startFret,
      forcedFirst: { string: anchor.string, fret: anchor.fret },
      maxShifts,
    })

    if (plan) {
      ascendingPlacements = plan.notes
      ascendingSegmentIndex = plan.notes.map(() => 0)
      plan.segments.forEach((segment, segmentIndex) => {
        for (const noteIndex of segment.noteIndices) {
          ascendingSegmentIndex[noteIndex] = segmentIndex
        }
      })

      return assemble(
        def,
        content,
        options.root,
        rootPc,
        rootMidi,
        preferFlat,
        instrument,
        anchor,
        plan,
        ascendingPlacements,
        ascendingSegmentIndex,
        ascendingOffsets,
        fullOffsets,
        noteValueBeats,
      )
    }

    rootMidi = anchor.midi
  } else {
    rootMidi = rootMidiFor(rootPc, instrument)
  }

  let window: PositionWindow
  if (options.positionStart === 'full') {
    window = { start: 0, end: instrument.frets }
  } else if (typeof options.positionStart === 'number') {
    window = positionWindow(instrument, options.positionStart)
  } else {
    window = positionWindow(instrument, defaultPositionStart(instrument, rootPc))
  }

  const pitches = ascendingOffsets.map((offset) => rootMidi + offset)
  const placed = placePitches(pitches, instrument, window)
  ascendingPlacements = placed.map((note) => ({
    midi: note.midi,
    string: note.string,
    fret: note.fret,
    stretch: false,
  }))
  ascendingSegmentIndex = ascendingPlacements.map(() => 0)

  const minFret = Math.min(...ascendingPlacements.map((note) => note.fret))
  const maxFret = Math.max(...ascendingPlacements.map((note) => note.fret))
  const fakePlan = {
    notes: ascendingPlacements as PlannedNote[],
    segments: [
      {
        startFret: minFret,
        endFret: maxFret,
        noteIndices: ascendingPlacements.map((_, index) => index),
        stretchIndices: [] as number[],
      },
    ],
  }

  return assemble(
    def,
    content,
    options.root,
    rootPc,
    rootMidi,
    preferFlat,
    instrument,
    undefined,
    fakePlan,
    ascendingPlacements,
    ascendingSegmentIndex,
    ascendingOffsets,
    fullOffsets,
    noteValueBeats,
  )
}

function assemble(
  def: ExerciseDef,
  content: ReturnType<typeof getContent>,
  root: string,
  rootPc: number,
  rootMidi: number,
  preferFlat: boolean,
  instrument: Instrument,
  anchor: PositionAnchor | undefined,
  plan: { segments: { startFret: number; endFret: number; stretchIndices: number[] }[] },
  ascendingPlacements: Placement[],
  ascendingSegmentIndex: number[],
  ascendingOffsets: number[],
  fullOffsets: number[],
  noteValueBeats: number,
): ResolvedExercise {
  const placements = applyDirection(ascendingPlacements, def.direction)
  const segmentIndexes = applyDirection(ascendingSegmentIndex, def.direction)

  // The mirrored offsets should match the requested direction exactly.
  const offsets =
    placements.length === fullOffsets.length ? fullOffsets : applyDirection(ascendingOffsets, def.direction)

  const events: ResolvedNote[] = placements.map((positioned, index) => {
    const offset = offsets[index] ?? 0
    const segmentIndex = segmentIndexes[index] ?? 0
    const segment = plan.segments[segmentIndex] ?? plan.segments[0]
    const beat = index * noteValueBeats
    return {
      midi: positioned.midi,
      note: midiNoteName(positioned.midi, preferFlat),
      pc: mod12(positioned.midi),
      rootOffset: offset,
      degree: degreeLabel(offset),
      interval: intervalName(offset),
      string: positioned.string,
      fret: positioned.fret,
      finger: fingerFor(positioned.fret, {
        start: segment.startFret,
        end: segment.endFret,
      }),
      stretch: positioned.stretch,
      segmentIndex,
      beat,
      durationBeats: noteValueBeats,
      bar: Math.floor(beat / 4) + 1,
      beatInBar: beat % 4,
    }
  })

  const segments: ResolvedSegment[] = plan.segments.map((segment, segmentIndex) => {
    const noteIndices = segmentIndexes
      .map((value, index) => (value === segmentIndex ? index : -1))
      .filter((index) => index >= 0)
    const stretchIndices = noteIndices.filter(
      (index) => placements[index]?.stretch,
    )
    return {
      startFret: segment.startFret,
      endFret: segment.endFret,
      startBeat: (noteIndices[0] ?? 0) * noteValueBeats,
      noteIndices,
      stretchIndices,
    }
  })

  const totalBeats = events.length * noteValueBeats
  const windowStart = Math.min(...segments.map((segment) => segment.startFret))
  const windowEnd = Math.max(...segments.map((segment) => segment.endFret))

  return {
    def,
    content,
    root,
    rootPc,
    rootMidi,
    preferFlat,
    instrumentId: instrument.id,
    anchor,
    windowStart,
    windowEnd,
    events,
    segments,
    totalBeats,
    bars: Math.max(1, Math.ceil(totalBeats / 4)),
  }
}

export { clamp }
