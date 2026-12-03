# Bass Practice Routines

A data-first practice book for P Bass and Mustang Bass. The Markdown pages are generated from the JSON files in `data/`; the same data can power a web app later.

## Run the build

```bash
node practice-routines/scripts/build-docs.mjs
```

The build validates every tab before writing. It checks pitch spelling, fret range, pair pivots and fill targets. If a note is wrong, the build fails instead of writing a bad page.

## What is here

- Five CAGED positions in C major
- Adjacent-position pairs with up/down and down/up variants
- Upper-octave extensions
- Seven progression-based fill pages drawn from the cover playlist
- A practice log and a printable pack

## Progression selection

These seven progressions were chosen because they recur across the cover playlist and cover the main fill situations: pop, rock, country/roots, minor and blues.

| Progression | Keys | Playlist anchors |
|---|---|---|
| Pop Axis (I–V–vi–IV) | C, D | Taylor Swift — Love Story; Oasis — Don't Look Back in Anger; Fall Out Boy — Sugar We're Going Down (I–IV–vi–IV rotation) |
| Three-Chord Pop (I–V–IV) | C, D | Jimmy Eat World — The Middle; Coldplay — Yellow; Third Eye Blind — Semi-Charmed Life |
| Three-Chord Rock (I–IV–V) | G, A | Steve Miller Band — The Joker; Tracy Chapman — Give Me One Reason; Turnpike Troubadours — Every Girl |
| Fifties / Doo-Wop (I–vi–IV–V) | G, E | The Police — Every Breath You Take; Hoobastank — The Reason |
| Roots Rock (I–♭VII–IV) | D, A | Tyler Childers — Whitehouse Road; The Beatles — Get Back |
| Minor Pop (i–III–VII–IV) | Em, Am | Oasis — Wonderwall; Don Henley — The Boys of Summer (related i–VI–VII motion); Pink Floyd — Comfortably Numb (related minor motion) |
| 12-Bar Blues (compressed I7–IV7–I7–V7) | A, E | Tracy Chapman — Give Me One Reason; Jimi Hendrix — Voodoo Child (Slight Return); Bill Withers — Ain't No Sunshine (minor blues feel) |

## Start here

1. Read the position map and pick today’s shape.
2. Play the warm-up, scale, triads and intervals on that position page.
3. On pair days, play both directions: up the lower shape then down the upper, and down the lower then up the upper.
4. Finish with the fill of the week from the matching progression page.
5. Log the tempo and move up one rung only when the shift is clean three times.

## The five-position system

This book uses **CAGED order**: C = Position 1, A = Position 2, G = Position 3, E = Position 4, D = Position 5. Some methods number E = 1, D = 2, C = 3, A = 4, G = 5. The shapes are the same; only the labels change.

| Position | Shape | C major box | Main roots |
|---|---|---|---|
| 1 | C | 0–5 | C2, C3 |
| 2 | A | 2–6 | C2, C3 |
| 3 | G | 4–8 | C2, C3 |
| 4 | E | 7–11 | C2, C3 |
| 5 | D | 9–13 | C3 |

The positions are shapes, not fixed fret regions. Each shape overlaps its neighbours, and the pair pages use that overlap as the shift point.

If you use a method that starts with the E shape, this is the translation:

| This book | E-shape-first method |
|---|---|
| 1 (C) | 3 |
| 2 (A) | 4 |
| 3 (G) | 5 |
| 4 (E) | 1 |
| 5 (D) | 2 |

## Session template

| Block | Time | What to do |
|---|---:|---|
| Warm-up in the shape | 4 min | Chromatic 1-2-3-4, one string at a time. |
| Scale block | 8 min | C major, C major pentatonic, straight and in 3rds. |
| Triad block | 7 min | Diatonic triads and inversions in the shape. |
| Interval block | 5 min | 3rds, 4ths, 5ths and octaves. |
| Fill of the week | 5 min | One progression, one or two fills, with rhythmic variations. |
| Cool-down | 1 min | Slow descending scale; check tension and timing. |

Move up one rung only after three clean passes at the current tempo. If the shift is uneven, drop back one rung.

## Ten-day rotation

| Day | Focus | Fill progression |
|---|---|---|
| 1 | P1 · C | Pop Axis |
| 2 | Pair 1+2 — C + A | Pop Axis |
| 3 | P2 · A | Three-Chord Pop |
| 4 | Pair 2+3 — A + G | Three-Chord Pop |
| 5 | P3 · G | Three-Chord Rock |
| 6 | Pair 3+4 — G + E | Three-Chord Rock |
| 7 | P4 · E | Fifties / Doo-Wop |
| 8 | Pair 4+5 — E + D | Fifties / Doo-Wop |
| 9 | P5 · D | Roots Rock |
| 10 | Pair 5+1o — D + C Octave | Roots Rock |

## Seven-week fill rotation

| Week | Progression | Focus |
|---|---|---|
| 1 | Pop Axis | Target the next chord's third; keep the line singable. |
| 2 | Three-Chord Pop | Make the V-to-IV move the high point. |
| 3 | Three-Chord Rock | Use pentatonic and dominant arpeggio language. |
| 4 | Fifties / Doo-Wop | Aim for guide tones on every chord change. |
| 5 | Roots Rock | Use the flat-seven chord and open strings. |
| 6 | Minor Pop | Resolve the minor line to the relative major. |
| 7 | 12-Bar Blues | Build turnarounds and chromatic approaches. |

## Tab legend

Strings are printed G–D–A–E, top to bottom. Numbers are frets. Each column is an eighth note unless the page says otherwise.

| Symbol | Meaning |
|---|---|
| `h` | hammer-on |
| `p` | pull-off |
| `/` | slide up |
| `\` | slide down |
| `~` | vibrato |
| `x` | ghost note |
| `( )` | optional note |

The generated tabs are plain eighth-note grids, so the technique symbols are used in the written variations rather than printed in every grid.

## Instruments

| Instrument | Scale | Frets | Note |
|---|---|---|---|
| P Bass | 34-inch | 20 | More sustain; use it for long-note fills and octaves. |
| Mustang Bass | 30-inch | 19 | Easier stretches; omit 20th-fret notes. |

## File index

- Positions: [1 C](./01-position-c-shape.md) · [2 A](./02-position-a-shape.md) · [3 G](./03-position-g-shape.md) · [4 E](./04-position-e-shape.md) · [5 D](./05-position-d-shape.md)
- Pairs: [1+2](./06-pair-1-2-c-a.md) · [2+3](./07-pair-2-3-a-g.md) · [3+4](./08-pair-3-4-g-e.md) · [4+5](./09-pair-4-5-e-d.md) · [5+1o](./10-pair-5-1-d-c.md)
- [Upper octave](./11-upper-octave.md)
- [Ten-day routine](./12-routine.md)
- Fills: [Pop axis](./fills/01-pop-axis.md) · [Three-chord pop](./fills/02-three-chord-pop.md) · [Three-chord rock](./fills/03-three-chord-rock.md) · [Fifties](./fills/04-fifties.md) · [Roots rock](./fills/05-roots-rock.md) · [Minor pop](./fills/06-minor-pop.md) · [Blues](./fills/07-blues.md)
- [Progress log](./progress-log.md)
- [Print pack](./print-pack.md) — everything in one printable file

## Printing

Print `print-pack.md` for the whole book, or print individual pages from a Markdown viewer. The page-break markers are HTML comments-friendly and are ignored by viewers that do not style them.

## Source of truth

Edit the JSON in `data/`, not the generated Markdown. The build script is `scripts/build-docs.mjs`; the music and tab helpers are in `scripts/lib.mjs`.

## Web app later

The JSON files are already shaped like content for a web app: positions, pairs, progressions, fills and routines are separate records. A future app can read the same data, render `fills/*.json` events with a fretboard/tab component, and generate the Markdown with the same build script. No parsing of ASCII tab is required.
