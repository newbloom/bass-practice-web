# Bass Practice

A web app for bass guitar players: a library of practice exercises rendered on a
fretboard and in tab, with a metronome, playback and a speed trainer.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm test         # theory / engine unit tests
```

## What's in v1

- **32 exercises** across scales, triads, arpeggios, interval skips, sequences and
  generated position runs.
- **Fretboard + tab** for every exercise, in any of 12 keys.
- **Root-anchored positions**: scale exercises step through the places the tonic
  can start where a complete run fits the neck (e.g. C major: 2nd, 7th, 14th).
- **Two-octave fingering**: a four-fret hand position with an optional fifth-fret
  stretch, plus a shift planner that moves positions for two-octave runs.
- **Position runs**: loop through playable positions, a set number of passes each,
  with auto-advance and wrap.
- **Labels**: scale degrees, note names, intervals or plain dots.
- **Quick stepping**: arrows (and ←/→, Shift+←/→) for key and position.
- **Audio**: synth playback, click track, looping and a speed trainer that adds
  4 BPM every two bars.
- **Instrument profiles**: P Bass (34", 20 frets), Mustang Bass (30", 19 frets)
  and a 5-string with a low B.
- **Local-first**: favorites, tempos, key/position and settings live in
  `localStorage`. No accounts.
- **Print stylesheet**: print an exercise straight to a practice sheet.

## How it fits together

```
src/
  theory/       note math, keys, degrees, interval names, content definitions
  fretboard/    instrument presets, four-fret fingering planner, placement
  exercises/    exercise types, pattern generation, resolver, positions, runs, catalog
  audio/        Tone.js playback and metronome (lazy-loaded)
  components/   Fretboard, Tab, TransportBar
  pages/        Library, Exercise, Settings
  state/        Zustand store with localStorage persistence
tests/          vitest coverage for the theory and fingering engines
```

The flow is:

1. An `ExerciseDef` describes the content (e.g. major scale), pattern (straight,
   in 3rds, 1-2-3-4), octaves and direction.
2. For scales, `playablePositions` enumerates the root anchors where a complete run
   fits the neck. The chosen anchor is passed to `resolveExercise`.
3. `resolveExercise` builds the spelled pitch sequence, then `planFingering` maps it
   to four-fret positions (with an optional fifth-fret stretch and up to three
   shifts for two-octave runs). Descending halves mirror the ascending fingering.
4. Position runs (`buildRun`) chain the selected positions, repeating each run and
   bar-aligning the cycles.
5. `Fretboard` and `Tab` render the resolved notes, position bands and cycle.

### Adding an exercise

Add a content type in `src/theory/content.ts` if needed, then append an entry to
`EXERCISES` in `src/exercises/catalog.ts`:

```ts
{
  id: 'major-scale',
  name: 'Major Scale',
  family: 'scale',
  contentId: 'major',
  pattern: 'straight',
  octaves: 1,
  direction: 'both',
  description: 'The foundation: seven notes, up and back down.',
}
```

Set `run: { from: 1, to: 5, passes: 2, loop: true }` to open the exercise in
position-run mode.

Patterns are generated in `src/exercises/patterns.ts`. Add a new `PatternId` and
its index logic there to create a new sequence type.

## Notes / limits

- Scale positions are root-anchored, so a key may have only a few playable
  positions (C major 1 octave has three). The run panel clamps to what exists.
- Triads, arpeggios and interval studies still use the simpler window placement;
  the root-anchored model is currently for scales.
- The shift planner is tuned for major/minor/pentatonic shapes. A per-exercise
  override map lives in `src/exercises/overrides.ts` for hand-corrected fingerings.
- Standard notation is not rendered yet; tab is the primary rhythm/position view.
