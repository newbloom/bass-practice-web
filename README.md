# Bass Practice

A web app for bass players built on the practice book in
[`practice-routines/docs/`](./practice-routines/docs/README.md).

**Live:** https://newbloom.github.io/bass-practice-web/

Two halves share one music engine:

- **Routines** — the ten-day CAGED rotation, five position shapes plus upper-octave
  extensions, adjacent-position pairs, seven progression fills, a session runner,
  tempo ladders and a progress log.
- **Drills** — the original 32-exercise library: scales, triads, arpeggios, interval
  skips, sequences and generated position runs, in any of 12 keys.

Everything is generated from the JSON in `practice-routines/data/`. Fretboard and
tab layouts are rendered from the same resolved note model, so a data fix shows up
in both the app and the printable docs.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build
npm test             # theory, fingering and routine tests
npm run check:data   # rebuild/validate the printable docs from data/
```

The data build validates every tab before writing: pitch spelling, P Bass and
Mustang fret range, pair pivots and fill targets. The app imports the same JSON
directly, and `tests/routines.test.ts` asserts the fills resolve and stay in range.

## What's in the app

- **Today** — the current rotation day, session template and fill of the week.
- **Positions** — CAGED shapes P1–P5 plus P1o–P3o, with roots, character notes and
  instrument caveats.
- **Pairs** — five adjacent pairs in up/down and down/up directions, with the pivot
  highlighted at the hand-off.
- **Fills** — seven progressions, key switching, degree-based fills and target-note
  checks.
- **Session** — a per-block timer with skip, ±1 minute, tempo click and the
  three-clean-passes rule.
- **Progress** — tempo ladders, pass counts, history, JSON export/import.
- **Print** — today's session, shape and fill on one printable sheet.
- **Drills** — the exercise library with fretboard, tab, metronome, looping and the
  speed trainer.

Playback is shared across all three exercise views: drills, positions/pairs and fills
use the same synth, click, loop and speed trainer. The fretboard dims everything
outside the current hand position or chord group as playback moves through it.
Scale exercises also draw the **full scale map**: every playable location of every
scale tone across the neck, with the current position lit over the muted reference
dots.

## How it fits together

```
practice-routines/
  data/         source of truth: positions, pairs, progressions, fills, routines
  scripts/      music helpers + Markdown/validation build
  docs/         generated practice pages and print pack
src/
  routines/     typed data loader, note builders, rotation, progress store
  theory/       note math, keys, degrees, interval names, content definitions
  fretboard/    instrument presets, four-fret fingering planner, placement
  exercises/    exercise types, pattern generation, resolver, positions, runs
  audio/        Tone.js playback and metronome (lazy-loaded)
  components/   Fretboard, Tab, TransportBar, routine note/tempo blocks
  pages/        routine pages, Library/Exercise, Settings
  state/        Zustand stores with localStorage persistence
tests/          theory, fingering and routine coverage
```

The routine flow:

1. `src/routines/data.ts` imports and types the JSON book.
2. `src/routines/build.ts` expands a position, pair or fill into `ResolvedNote[]`
   using the shared placement engine.
3. `Fretboard` and `Tab` render those notes; the same component is used by Drills.
4. `src/routines/rotation.ts` maps a start date onto the ten-day cycle and
   seven-week fill rotation.
5. `useRoutineStore` keeps tempos, clean passes and history in `localStorage`
   under `bass-routines` (separate from the drill settings key).

## Notes / limits

- Scale positions are root-anchored for the drill exercises; the routine book uses
  the authored CAGED boxes.
- The two-octave shift planner only moves the hand four frets at a time, so runs walk
  adjacent positions instead of leaping up the neck.
- Triads, arpeggios and interval drills still use the simpler window placement.
- The shift planner is tuned for major/minor/pentatonic shapes. A per-exercise
  override map lives in `src/exercises/overrides.ts`.
- Standard notation is not rendered; tab is the primary rhythm/position view.
- Routine progress is local-only; export/import is the backup path.

## Deploy

Pushes to `main` run the data check, tests and production build, then deploy `dist`
to GitHub Pages (`.github/workflows/deploy.yml`). The Vite `base` is set to
`/bass-practice-web/` for builds so project-page assets resolve correctly.
