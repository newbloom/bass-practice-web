/**
 * Per-exercise fingering overrides.
 *
 * The planner handles major/minor/pentatonic shapes well, but a hand-authored
 * fingering can be dropped in here for any shape that needs correcting. The
 * notes are the ascending half of the run; descending halves are mirrored.
 */
export interface FingeringOverride {
  /** String/fret for each ascending note. */
  notes: { string: number; fret: number }[]
  /** Hand positions, referenced by segmentIndex. */
  segments: { startFret: number; endFret: number }[]
  /** Segment index for each note. */
  segmentIndex: number[]
}

export const FINGERING_OVERRIDES: Record<string, FingeringOverride> = {}

export function overrideKey(
  defId: string,
  root: string,
  octaves: number,
  anchorSignature?: string,
): string {
  return `${defId}|${root}|${octaves}|${anchorSignature ?? 'window'}`
}

export function getFingeringOverride(
  defId: string,
  root: string,
  octaves: number,
  anchorSignature?: string,
): FingeringOverride | undefined {
  return FINGERING_OVERRIDES[overrideKey(defId, root, octaves, anchorSignature)]
}
