# Bass Practice — Print Pack

Generated from the same data as the individual pages.

<div class="page-break"></div>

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

<div class="page-break"></div>

# Position 1 — C Shape

> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`; do not edit this page by hand.

**Shape:** C · **Fret box:** 0–5 · **Core:** 1–4 · **Stretch:** 5

Open-position shape. Uses open strings where possible and reaches the fifth-fret C as a stretch.

## At a glance

| | |
|---|---|
| Position | 1 (C shape) |
| Fret box | 0–5 |
| Roots | C2 on A3; C3 on G5 |
| P Bass | 20 frets; all notes in this box fit |
| Mustang | Both basses use the same notes. The short scale makes the fifth-fret stretch easier. |

## Warm-up

Chromatic 1-2-3-4 in the core of the shape. One string at a time, eighth notes.

```text
G|------------------------|------------1--2--3--4--|
D|------------------------|1--2--3--4--------------|
A|------------1--2--3--4--|------------------------|
E|1--2--3--4--------------|------------------------|
Frets 1–4 on each string.
```

## C major scale

Straight up and down. Say the note names or scale degrees as you play.

```text
G|------------0--2--4--5--|
D|---0--2--3--------------|
A|3-----------------------|
E|------------------------|
C major C2–C3 in the C shape.
```

### In thirds

Up a third, down a step. Keep the shift smooth and let the metronome carry the time.

```text
G|---------------0-----2--|0--4--2--5--------------|
D|---2--0--3--2-----3-----|------------------------|
A|3-----------------------|------------------------|
E|------------------------|------------------------|
Diatonic thirds.
```

### 1-2-3-4 sequence

Groups of four climbing through the scale. This is a finger-independence drill, not a speed contest.

```text
G|---------------------0--|------0--2-----0--2--4--|0--2--4--5--------------|
D|---0--2--3--0--2--3-----|2--3--------3-----------|------------------------|
A|3-----------------------|------------------------|------------------------|
E|------------------------|------------------------|------------------------|
1-2-3-4 groups.
```

## C major pentatonic

Five notes, no half steps. Use this shape for fills and melodic lines.

```text
G|---------0--2--5--------|
D|---0--2-----------------|
A|3-----------------------|
E|------------------------|
C major pentatonic.
```

## Triads

Representative triads in the shape. Play each one as an arpeggio and listen for the chord quality.

```text
|C           F           |G           Am          |
G|------0--5--------------|---------0-----------2--|
D|---2-----------------3--|------0-----------2-----|
A|3--------------0--3-----|---2--------0--3--------|
E|------------1-----------|3-----------------------|
C, F, G and Am triads.
```

## Interval skipping

Diatonic intervals inside the shape. Keep the skipped string quiet with the right hand.

### Diatonic fourths

```text
G|---------0-----2-----4--|0--5--------------------|
D|---3--0-----2-----3-----|------------------------|
A|3-----------------------|------------------------|
E|------------------------|------------------------|
Diatonic fourths.
```

## Combine with the next position

Next: [Pair 1+2 — C + A](./06-pair-1-2-c-a.md).

Shift at C3 (G string, fret 5) going up, or C2 (A string, fret 3) going down.

## Checklist

- [ ] Warm-up clean at 60 BPM.
- [ ] C major scale up and down without looking at the fretboard.
- [ ] Thirds even; no accent on the string crossing.
- [ ] Triads clean; each note rings for its full value.
- [ ] Fourth skipping accurate at a slow tempo.
- [ ] Fill of the week played over the progression, not just as a lick.

## Tempo log

| Date | Warm-up | Scale | Thirds | Triads | Intervals | Fill | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

<div class="page-break"></div>

# Position 2 — A Shape

> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`; do not edit this page by hand.

**Shape:** A · **Fret box:** 2–6 · **Core:** 2–5 · **Stretch:** 6

Low-mid shape built around the A-form barre. A clean one-octave C major shape with no open strings.

## At a glance

| | |
|---|---|
| Position | 2 (A shape) |
| Fret box | 2–6 |
| Roots | C2 on A3; C3 on G5 |
| P Bass | 20 frets; all notes in this box fit |
| Mustang | Comfortable on both basses. The short scale makes the sixth-fret stretch easy. |

## Warm-up

Chromatic 1-2-3-4 in the core of the shape. One string at a time, eighth notes.

```text
G|------------------------|------------2--3--4--5--|
D|------------------------|2--3--4--5--------------|
A|------------2--3--4--5--|------------------------|
E|2--3--4--5--------------|------------------------|
Frets 2–5 on each string.
```

## C major scale

Straight up and down. Say the note names or scale degrees as you play.

```text
G|---------------2--4--5--|
D|------2--3--5-----------|
A|3--5--------------------|
E|------------------------|
C major C2–C3 in the A shape.
```

### In thirds

Up a third, down a step. Keep the shift smooth and let the metronome carry the time.

```text
G|---------------------2--|---4--2--5--------------|
D|---2-----3--2--5--3-----|5-----------------------|
A|3-----5-----------------|------------------------|
E|------------------------|------------------------|
Diatonic thirds.
```

### 1-2-3-4 sequence

Groups of four climbing through the scale. This is a finger-independence drill, not a speed contest.

```text
G|------------------------|---------2--------2--4--|---2--4--5--------------|
D|------2--3-----2--3--5--|2--3--5-----3--5--------|5-----------------------|
A|3--5--------5-----------|------------------------|------------------------|
E|------------------------|------------------------|------------------------|
1-2-3-4 groups.
```

## C major pentatonic

Five notes, no half steps. Use this shape for fills and melodic lines.

```text
G|------------2--5--------|
D|------2--5--------------|
A|3--5--------------------|
E|------------------------|
C major pentatonic.
```

## Triads

Representative triads in the shape. Play each one as an arpeggio and listen for the chord quality.

```text
|C           F           |G           Am          |
G|---------5-----2--5-----|---------------------2--|
D|---2--5-----3-----------|---------5--------2-----|
A|3-----------------------|---2--5--------3--------|
E|------------------------|3-----------5-----------|
C, F, G and Am triads.
```

## Interval skipping

Diatonic intervals inside the shape. Keep the skipped string quiet with the right hand.

### Diatonic fourths

```text
G|---------------2-----4--|---5--------------------|
D|---3-----5--2-----3-----|5-----------------------|
A|3-----5-----------------|------------------------|
E|------------------------|------------------------|
Diatonic fourths.
```

## Combine with the next position

Next: [Pair 2+3 — A + G](./07-pair-2-3-a-g.md).

Shift at C3 (G string, fret 5) going up, or C2 (A string, fret 3) going down.

## Checklist

- [ ] Warm-up clean at 60 BPM.
- [ ] C major scale up and down without looking at the fretboard.
- [ ] Thirds even; no accent on the string crossing.
- [ ] Triads clean; each note rings for its full value.
- [ ] Fourth skipping accurate at a slow tempo.
- [ ] Fill of the week played over the progression, not just as a lick.

## Tempo log

| Date | Warm-up | Scale | Thirds | Triads | Intervals | Fill | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

<div class="page-break"></div>

# Position 3 — G Shape

> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`; do not edit this page by hand.

**Shape:** G · **Fret box:** 4–8 · **Core:** 4–7 · **Stretch:** 8

Middle-neck shape with roots on the E and G strings. Compact and useful for fills that cross the neck.

## At a glance

| | |
|---|---|
| Position | 3 (G shape) |
| Fret box | 4–8 |
| Roots | C2 on E8; C3 on G5 |
| P Bass | 20 frets; all notes in this box fit |
| Mustang | Fits both basses. Watch the string crossing between the D and G strings. |

## Warm-up

Chromatic 1-2-3-4 in the core of the shape. One string at a time, eighth notes.

```text
G|------------------------|------------4--5--6--7--|
D|------------------------|4--5--6--7--------------|
A|------------4--5--6--7--|------------------------|
E|4--5--6--7--------------|------------------------|
Frets 4–7 on each string.
```

## C major scale

Straight up and down. Say the note names or scale degrees as you play.

```text
G|------------------4--5--|
D|------------5--7--------|
A|---5--7--8--------------|
E|8-----------------------|
C major C2–C3 in the G shape.
```

### In thirds

Up a third, down a step. Keep the shift smooth and let the metronome carry the time.

```text
G|------------------------|---4-----5--------------|
D|---------------5-----7--|5-----7-----------------|
A|---7--5--8--7-----8-----|------------------------|
E|8-----------------------|------------------------|
Diatonic thirds.
```

### 1-2-3-4 sequence

Groups of four climbing through the scale. This is a finger-independence drill, not a speed contest.

```text
G|------------------------|---------------------4--|------4--5--------------|
D|---------------------5--|------5--7-----5--7-----|5--7--------------------|
A|---5--7--8--5--7--8-----|7--8--------8-----------|------------------------|
E|8-----------------------|------------------------|------------------------|
1-2-3-4 groups.
```

## C major pentatonic

Five notes, no half steps. Use this shape for fills and melodic lines.

```text
G|---------------5--------|
D|---------5--7-----------|
A|---5--7-----------------|
E|8-----------------------|
C major pentatonic.
```

## Triads

Representative triads in the shape. Play each one as an arpeggio and listen for the chord quality.

```text
|C           F           |G           Am          |
G|---------5--------5-----|---4--7-----------------|
D|------5--------7--------|5--------------------7--|
A|---7--------8-----------|------------------7-----|
E|8-----------------------|------------5--8--------|
C, F, G and Am triads.
```

## Interval skipping

Diatonic intervals inside the shape. Keep the skipped string quiet with the right hand.

### Diatonic fourths

```text
G|---------------------4--|---5--------------------|
D|---------5-----7--------|5-----------------------|
A|---8--5-----7-----8-----|------------------------|
E|8-----------------------|------------------------|
Diatonic fourths.
```

## Combine with the next position

Next: [Pair 3+4 — G + E](./08-pair-3-4-g-e.md).

Shift at C3. The G shape finds it on the G string; the E shape finds it on the D string.

## Checklist

- [ ] Warm-up clean at 60 BPM.
- [ ] C major scale up and down without looking at the fretboard.
- [ ] Thirds even; no accent on the string crossing.
- [ ] Triads clean; each note rings for its full value.
- [ ] Fourth skipping accurate at a slow tempo.
- [ ] Fill of the week played over the progression, not just as a lick.

## Tempo log

| Date | Warm-up | Scale | Thirds | Triads | Intervals | Fill | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

<div class="page-break"></div>

# Position 4 — E Shape

> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`; do not edit this page by hand.

**Shape:** E · **Fret box:** 7–11 · **Core:** 7–10 · **Stretch:** 11

Mid-upper barre-feel shape. The root sits on the E string and the octave on the D string.

## At a glance

| | |
|---|---|
| Position | 4 (E shape) |
| Fret box | 7–11 |
| Roots | C2 on E8; C3 on D10 |
| P Bass | 20 frets; all notes in this box fit |
| Mustang | Fits both basses. The long-scale P Bass benefits from keeping the thumb behind the neck here. |

## Warm-up

Chromatic 1-2-3-4 in the core of the shape. One string at a time, eighth notes.

```text
G|------------------------|------------7--8--9--10-|
D|------------------------|7--8--9--10-------------|
A|------------7--8--9--10-|------------------------|
E|7--8--9--10-------------|------------------------|
Frets 7–10 on each string.
```

## C major scale

Straight up and down. Say the note names or scale degrees as you play.

```text
G|------------------------|
D|---------------7--9--10-|
A|------7--8--10----------|
E|8--10-------------------|
C major C2–C3 in the E shape.
```

### In thirds

Up a third, down a step. Keep the shift smooth and let the metronome carry the time.

```text
G|------------------------|------------------------|
D|---------------------7--|---9--7--10-------------|
A|---7-----8--7--10-8-----|10----------------------|
E|8-----10----------------|------------------------|
Diatonic thirds.
```

### 1-2-3-4 sequence

Groups of four climbing through the scale. This is a finger-independence drill, not a speed contest.

```text
G|------------------------|------------------------|------------------------|
D|------------------------|---------7--------7--9--|---7--9--10-------------|
A|------7--8-----7--8--10-|7--8--10----8--10-------|10----------------------|
E|8--10-------10----------|------------------------|------------------------|
1-2-3-4 groups.
```

## C major pentatonic

Five notes, no half steps. Use this shape for fills and melodic lines.

```text
G|------------------------|
D|------------7--10-------|
A|------7--10-------------|
E|8--10-------------------|
C major pentatonic.
```

## Triads

Representative triads in the shape. Play each one as an arpeggio and listen for the chord quality.

```text
|C           F           |G           Am          |
G|---------------------10-|------7-----------9-----|
D|---------10----7--10----|---9--------7--10-------|
A|---7--10----8-----------|10----------------------|
E|8-----------------------|------------------------|
C, F, G and Am triads.
```

## Interval skipping

Diatonic intervals inside the shape. Keep the skipped string quiet with the right hand.

### Diatonic fourths

```text
G|------------------------|------------------------|
D|---------------7-----9--|---10-------------------|
A|---8-----10-7-----8-----|10----------------------|
E|8-----10----------------|------------------------|
Diatonic fourths.
```

## Combine with the next position

Next: [Pair 4+5 — E + D](./09-pair-4-5-e-d.md).

Shift at F3 (G string, fret 10). Both shapes reach it on the same string.

## Checklist

- [ ] Warm-up clean at 60 BPM.
- [ ] C major scale up and down without looking at the fretboard.
- [ ] Thirds even; no accent on the string crossing.
- [ ] Triads clean; each note rings for its full value.
- [ ] Fourth skipping accurate at a slow tempo.
- [ ] Fill of the week played over the progression, not just as a lick.

## Tempo log

| Date | Warm-up | Scale | Thirds | Triads | Intervals | Fill | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

<div class="page-break"></div>

# Position 5 — D Shape

> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`; do not edit this page by hand.

**Shape:** D · **Fret box:** 9–13 · **Core:** 9–12 · **Stretch:** 13

High-neck shape. Complete scales no longer fit, so this position is used for triads, intervals and fills.

## At a glance

| | |
|---|---|
| Position | 5 (D shape) |
| Fret box | 9–13 |
| Roots | C3 on D10 |
| P Bass | 20 frets; all notes in this box fit |
| Mustang | Fits both basses. The 19-fret Mustang has all notes in this box. |

## Warm-up

Chromatic 1-2-3-4 in the core of the shape. One string at a time, eighth notes.

```text
G|------------------------|------------9--10-11-12-|
D|------------------------|9--10-11-12-------------|
A|------------9--10-11-12-|------------------------|
E|9--10-11-12-------------|------------------------|
Frets 9–12 on each string.
```

## C major scale

Straight up and down. Say the note names or scale degrees as you play.

```text
G|------9--10-12----------|
D|10-12-------------------|
A|------------------------|
E|------------------------|
C major C3–G3 in the D shape.
```

_Only a fragment of the scale fits in this high position. Use Pair 5+1o for the octave connection._

### In thirds

Up a third, down a step. Keep the shift smooth and let the metronome carry the time.

```text
G|---9-----10-9--12-------|
D|10----12----------------|
A|------------------------|
E|------------------------|
Diatonic thirds.
```

### 1-2-3-4 sequence

Groups of four climbing through the scale. This is a finger-independence drill, not a speed contest.

```text
G|------9--10----9--10-12-|
D|10-12-------12----------|
A|------------------------|
E|------------------------|
1-2-3-4 groups.
```

## C major pentatonic

Five notes, no half steps. Use this shape for fills and melodic lines.

```text
G|------9--12-------------|
D|10-12-------------------|
A|------------------------|
E|------------------------|
C major pentatonic.
```

## Triads

Representative triads in the shape. Play each one as an arpeggio and listen for the chord quality.

```text
|C           F           |G           Am          |
G|---9--12-------------10-|---------12-------9-----|
D|10----------------10----|---9--12-------10-------|
A|---------------12-------|10----------12----------|
E|------------13----------|------------------------|
C, F, G and Am triads.
```

## Interval skipping

Diatonic intervals inside the shape. Keep the skipped string quiet with the right hand.

### Diatonic fourths

```text
G|---10----12-------------|
D|10----12----------------|
A|------------------------|
E|------------------------|
Diatonic fourths.
```

## Combine with the next position

Next: [Pair 5+1o — D + C Octave](./10-pair-5-1-d-c.md).

Shift at G3 (G string, fret 12). Both shapes reach it on the same string.

## Checklist

- [ ] Warm-up clean at 60 BPM.
- [ ] C major scale up and down without looking at the fretboard.
- [ ] Thirds even; no accent on the string crossing.
- [ ] Triads clean; each note rings for its full value.
- [ ] Fourth skipping accurate at a slow tempo.
- [ ] Fill of the week played over the progression, not just as a lick.

## Tempo log

| Date | Warm-up | Scale | Thirds | Triads | Intervals | Fill | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

<div class="page-break"></div>

# Pair 1+2 — C + A

> Generated from `data/pairs.json`. Edit the data file and run `node scripts/build-docs.mjs`.

The C shape and A shape cover the same low octave with different fingerings. This is the best pair for learning that a pitch can have more than one map.

## The overlap

| | |
|---|---|
| Lower | Position 1 — C Shape (0–5) |
| Upper | Position 2 — A Shape (2–6) |
| Shared range | C2–C3 |
| Shift | Shift at C3 (G string, fret 5) going up, or C2 (A string, fret 3) going down. |

The two shapes cover the same pitches with different fingerings. Play the pair slowly enough that the shift is inaudible.

## A) Up lower → Down upper

Ascend in the lower shape, shift on the pivot, then descend in the upper shape.

```text
G|------------0--2--4--5--|5--4--2-----------------|
D|---0--2--3--------------|---------5--3--2--------|
A|3-----------------------|------------------5--3--|
E|------------------------|------------------------|
Shift at beat 4 (C3).
```

## B) Down lower → Up upper

Descend in the lower shape, shift on the pivot, then ascend in the upper shape.

```text
G|5--4--2--0--------------|---------------2--4--5--|
D|------------3--2--0-----|------2--3--5-----------|
A|---------------------3--|3--5--------------------|
E|------------------------|------------------------|
Shift at beat 4 (C2).
```

## Triad version

C major triad up the lower shape, down the upper shape. Name the chord tone on every note.

```text
G|------0--5--------------|
D|---2--------5--2--------|
A|3-----------------3-----|
E|------------------------|
Shift at beat 2.
```

## Interval version

Diatonic thirds up the lower shape, down the upper shape. The shift happens on the last note of the first pass.

```text
G|---------------0-----2--|0--4--2--5--5--2--4-----|2-----------------------|
D|---2--0--3--2-----3-----|---------------------5--|---3--5--2--3-----2-----|
A|3-----------------------|------------------------|---------------5-----3--|
E|------------------------|------------------------|------------------------|
Shift at beat 6.
```

## Shift checklist

- [ ] The pivot note is held for its full value.
- [ ] The hand moves on the beat, not before it.
- [ ] The volume does not dip during the shift.
- [ ] The second shape uses its own fingering, not a copy of the first.
- [ ] Both directions are equally clean.

## Tempo log

| Date | Up/Down | Down/Up | Triads | Intervals | Notes |
|---|---|---|---|---|---|
| | | | | | |

<div class="page-break"></div>

# Pair 2+3 — A + G

> Generated from `data/pairs.json`. Edit the data file and run `node scripts/build-docs.mjs`.

The A shape sits low; the G shape reaches into the middle of the neck. The shared octave makes the hand-off smooth.

## The overlap

| | |
|---|---|
| Lower | Position 2 — A Shape (2–6) |
| Upper | Position 3 — G Shape (4–8) |
| Shared range | C2–C3 |
| Shift | Shift at C3 (G string, fret 5) going up, or C2 (A string, fret 3) going down. |

The two shapes cover the same pitches with different fingerings. Play the pair slowly enough that the shift is inaudible.

## A) Up lower → Down upper

Ascend in the lower shape, shift on the pivot, then descend in the upper shape.

```text
G|---------------2--4--5--|5--4--------------------|
D|------2--3--5-----------|------7--5--------------|
A|3--5--------------------|------------8--7--5-----|
E|------------------------|---------------------8--|
Shift at beat 4 (C3).
```

## B) Down lower → Up upper

Descend in the lower shape, shift on the pivot, then ascend in the upper shape.

```text
G|5--4--2-----------------|------------------4--5--|
D|---------5--3--2--------|------------5--7--------|
A|------------------5--3--|---5--7--8--------------|
E|------------------------|8-----------------------|
Shift at beat 4 (C2).
```

## Triad version

C major triad up the lower shape, down the upper shape. Name the chord tone on every note.

```text
G|---------5--------------|
D|---2--5-----5-----------|
A|3--------------7--------|
E|------------------8-----|
Shift at beat 2.
```

## Interval version

Diatonic thirds up the lower shape, down the upper shape. The shift happens on the last note of the first pass.

```text
G|---------------------2--|---4--2--5--5-----4-----|------------------------|
D|---2-----3--2--5--3-----|5--------------7-----5--|7-----5-----------------|
A|3-----5-----------------|------------------------|---8-----7--8--5--7-----|
E|------------------------|------------------------|---------------------8--|
Shift at beat 6.
```

## Shift checklist

- [ ] The pivot note is held for its full value.
- [ ] The hand moves on the beat, not before it.
- [ ] The volume does not dip during the shift.
- [ ] The second shape uses its own fingering, not a copy of the first.
- [ ] Both directions are equally clean.

## Tempo log

| Date | Up/Down | Down/Up | Triads | Intervals | Notes |
|---|---|---|---|---|---|
| | | | | | |

<div class="page-break"></div>

# Pair 3+4 — G + E

> Generated from `data/pairs.json`. Edit the data file and run `node scripts/build-docs.mjs`.

The G shape and E shape both live around the middle of the neck. The shift from C3 on the G string to C3 on the D string is the key move.

## The overlap

| | |
|---|---|
| Lower | Position 3 — G Shape (4–8) |
| Upper | Position 4 — E Shape (7–11) |
| Shared range | C2–C3 |
| Shift | Shift at C3. The G shape finds it on the G string; the E shape finds it on the D string. |

The two shapes cover the same pitches with different fingerings. Play the pair slowly enough that the shift is inaudible.

## A) Up lower → Down upper

Ascend in the lower shape, shift on the pivot, then descend in the upper shape.

```text
G|------------------4--5--|------------------------|
D|------------5--7--------|10-9--7-----------------|
A|---5--7--8--------------|---------10-8--7--------|
E|8-----------------------|------------------10-8--|
Shift at beat 4 (C3).
```

## B) Down lower → Up upper

Descend in the lower shape, shift on the pivot, then ascend in the upper shape.

```text
G|5--4--------------------|------------------------|
D|------7--5--------------|---------------7--9--10-|
A|------------8--7--5-----|------7--8--10----------|
E|---------------------8--|8--10-------------------|
Shift at beat 4 (C2).
```

## Triad version

C major triad up the lower shape, down the upper shape. Name the chord tone on every note.

```text
G|---------5--------------|
D|------5-----------------|
A|---7--------10-7--------|
E|8-----------------8-----|
Shift at beat 2.
```

## Interval version

Diatonic thirds up the lower shape, down the upper shape. The shift happens on the last note of the first pass.

```text
G|------------------------|---4-----5--------------|------------------------|
D|---------------5-----7--|5-----7-----10-7--9-----|7-----------------------|
A|---7--5--8--7-----8-----|---------------------10-|---8--10-7--8-----7-----|
E|8-----------------------|------------------------|---------------10----8--|
Shift at beat 6.
```

## Shift checklist

- [ ] The pivot note is held for its full value.
- [ ] The hand moves on the beat, not before it.
- [ ] The volume does not dip during the shift.
- [ ] The second shape uses its own fingering, not a copy of the first.
- [ ] Both directions are equally clean.

## Tempo log

| Date | Up/Down | Down/Up | Triads | Intervals | Notes |
|---|---|---|---|---|---|
| | | | | | |

<div class="page-break"></div>

# Pair 4+5 — E + D

> Generated from `data/pairs.json`. Edit the data file and run `node scripts/build-docs.mjs`.

A high-neck pair. The range is C3–F3 because the D shape no longer contains a full octave and the E shape runs out of neck above F3. This pair is about triads, intervals and fill placement.

## The overlap

| | |
|---|---|
| Lower | Position 4 — E Shape (7–11) |
| Upper | Position 5 — D Shape (9–13) |
| Shared range | C3–F3 |
| Shift | Shift at F3 (G string, fret 10). Both shapes reach it on the same string. |

The two shapes cover the same pitches with different fingerings. Play the pair slowly enough that the shift is inaudible.

## A) Up lower → Down upper

Ascend in the lower shape, shift on the pivot, then descend in the upper shape.

```text
G|---7--9--10-10-9--------|
D|10----------------12-10-|
A|------------------------|
E|------------------------|
Shift at beat 2 (F3).
```

## B) Down lower → Up upper

Descend in the lower shape, shift on the pivot, then ascend in the upper shape.

```text
G|10-9--7-----------9--10-|
D|---------10-10-12-------|
A|------------------------|
E|------------------------|
Shift at beat 2 (C3).
```

## Triad version

C major triad up the lower shape, down the upper shape. Name the chord tone on every note.

```text
G|------------12-9--------|
D|---------10-------10----|
A|---7--10----------------|
E|8-----------------------|
Shift at beat 2.
```

## Interval version

Diatonic thirds up the lower shape, down the upper shape. The shift happens on the last note of the first pass.

```text
G|---9--7--10-10----9-----|
D|10-------------12----10-|
A|------------------------|
E|------------------------|
Shift at beat 2.
```

## Shift checklist

- [ ] The pivot note is held for its full value.
- [ ] The hand moves on the beat, not before it.
- [ ] The volume does not dip during the shift.
- [ ] The second shape uses its own fingering, not a copy of the first.
- [ ] Both directions are equally clean.

## Tempo log

| Date | Up/Down | Down/Up | Triads | Intervals | Notes |
|---|---|---|---|---|---|
| | | | | | |

<div class="page-break"></div>

# Pair 5+1o — D + C Octave

> Generated from `data/pairs.json`. Edit the data file and run `node scripts/build-docs.mjs`.

Closes the CAGED loop. The D shape hands off to the C shape one octave above Position 1. The range stays C3–G3 so both shapes have notes to play.

## The overlap

| | |
|---|---|
| Lower | Position 5 — D Shape (9–13) |
| Upper | Position 1 Octave — C Shape (12–17) |
| Shared range | C3–G3 |
| Shift | Shift at G3 (G string, fret 12). Both shapes reach it on the same string. |

The two shapes cover the same pitches with different fingerings. Play the pair slowly enough that the shift is inaudible.

## A) Up lower → Down upper

Ascend in the lower shape, shift on the pivot, then descend in the upper shape.

```text
G|------9--10-12-12-------|------------------------|
D|10-12-------------15-14-|12----------------------|
A|------------------------|---15-------------------|
E|------------------------|------------------------|
Shift at beat 2.5 (G3).
```

## B) Down lower → Up upper

Descend in the lower shape, shift on the pivot, then ascend in the upper shape.

```text
G|12-10-9-----------------|------------------------|
D|---------12-10-------14-|15-17-------------------|
A|---------------15-17----|------------------------|
E|------------------------|------------------------|
Shift at beat 2.5 (C3).
```

## Triad version

C major triad up the lower shape, down the upper shape. Name the chord tone on every note.

```text
G|---9--12-12-------------|
D|10----------14----------|
A|---------------15-------|
E|------------------------|
Shift at beat 1.5.
```

## Interval version

Diatonic thirds up the lower shape, down the upper shape. The shift happens on the last note of the first pass.

```text
G|---9-----10-9--12-12----|------------------------|
D|10----12-------------14-|15-12-14----------------|
A|------------------------|---------15-------------|
E|------------------------|------------------------|
Shift at beat 3.
```

## Shift checklist

- [ ] The pivot note is held for its full value.
- [ ] The hand moves on the beat, not before it.
- [ ] The volume does not dip during the shift.
- [ ] The second shape uses its own fingering, not a copy of the first.
- [ ] Both directions are equally clean.

## Tempo log

| Date | Up/Down | Down/Up | Triads | Intervals | Notes |
|---|---|---|---|---|---|
| | | | | | |

<div class="page-break"></div>

# Upper Octave

> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`.

The CAGED cycle repeats at fret 12. On a 19-fret Mustang, the upper shapes run out of neck sooner than on a 20-fret P Bass. These are extension exercises, not part of the core five-position rotation.

## Position 1 Octave — C Shape

The C shape one octave above Position 1. A full C major octave fits on both basses.

- Box: 12–17
- Roots: C3 on A15; C4 on G17
- Mustang: Fits both basses.

```text
G|---------------14-16-17-|
D|------14-15-17----------|
A|15-17-------------------|
E|------------------------|
C major, C3–C4.
```

## Position 2 Octave — A Shape

The A shape one octave above Position 2. A full C major octave fits on both basses.

- Box: 14–18
- Roots: C3 on A15; C4 on G17
- Mustang: Fits both basses.

```text
G|---------------14-16-17-|
D|------14-15-17----------|
A|15-17-------------------|
E|------------------------|
C major, C3–C4.
```

## Position 3 Octave — G Shape

Upper G shape. The P Bass can reach the 20th-fret C; the Mustang cannot, so the shape is a fragment there.

- Box: 16–20
- Roots: C3 on E20; C4 on G17
- Mustang: Mustang: use the C4 root on the G string and omit the 20th-fret C on the E string.

The tab below shows the playable C4–D4 fragment. The 20th-fret C on the E string is a separate P Bass anchor; the Mustang omits it.

```text
G|17-19-------------------|
D|------------------------|
A|------------------------|
E|------------------------|
C major, C4–D4.
```

## Upper pair — 1o + 2o

Up the upper C shape, down the upper A shape. This is the same exercise as Pair 1+2, one octave higher.

```text
G|---------------14-16-17-|17-16-14----------------|
D|------14-15-17----------|---------17-15-14-------|
A|15-17-------------------|------------------17-15-|
E|------------------------|------------------------|
Shift at beat 4.
```

## Mustang notes

- The 20th-fret C in the upper G shape is P Bass only.
- On the Mustang, use the C4 root on the G string and omit the 20th-fret E-string note.
- The upper D and E shapes are out of range on both basses; use the upper C and A shapes for high fills.

<div class="page-break"></div>

# Ten-Day Routine

> Generated from `data/routines.json`. Edit the data file and run `node scripts/build-docs.mjs`.

The cycle alternates a single-position day with an adjacent-pair day. That gives every shape its own deep-practice session and every overlap its own shift session.

## Single-position day — 30 minutes

| Block | Time | What to do |
|---|---:|---|
| Warm-up in the shape | 4 min | Chromatic 1-2-3-4, one string at a time. |
| Scale block | 8 min | C major, C major pentatonic, straight and in 3rds. |
| Triad block | 7 min | Diatonic triads and inversions in the shape. |
| Interval block | 5 min | 3rds, 4ths, 5ths and octaves. |
| Fill of the week | 5 min | One progression, one or two fills, with rhythmic variations. |
| Cool-down | 1 min | Slow descending scale; check tension and timing. |

## Pair day — 30 minutes

| Block | Time | What to do |
|---|---:|---|
| Warm-up | 3 min | Chromatic 1-2-3-4 in the lower shape. |
| Pair scales: Up/Down | 6 min | Ascend lower, shift, descend upper. |
| Pair scales: Down/Up | 6 min | Descend lower, shift, ascend upper. |
| Triads across the pair | 5 min | C triad up lower, down upper; then inversions. |
| Intervals across the shift | 4 min | Diatonic thirds and fourths through both shapes. |
| Fill of the week | 4 min | Apply the progression fill at the shift point. |
| Cool-down | 2 min | Slow descending scale in the upper shape. |

## Adapt the session

- **20 minutes:** For a 20-minute day, keep the warm-up, one scale block, one pair direction and one fill. Drop the second pair direction and the interval block.
- **45 minutes:** For a 45-minute day, add a second key, repeat each pair direction twice, and record one clean take of the fill.

## The cycle

| Day | Focus | Page | Fill progression |
|---|---|---|---|
| 1 | P1 · C | [Position 1 — C Shape](./01-position-c-shape.md) | Pop Axis |
| 2 | Pair 1+2 — C + A | [Pair page](./06-pair-1-2-c-a.md) | Pop Axis |
| 3 | P2 · A | [Position 2 — A Shape](./02-position-a-shape.md) | Three-Chord Pop |
| 4 | Pair 2+3 — A + G | [Pair page](./07-pair-2-3-a-g.md) | Three-Chord Pop |
| 5 | P3 · G | [Position 3 — G Shape](./03-position-g-shape.md) | Three-Chord Rock |
| 6 | Pair 3+4 — G + E | [Pair page](./08-pair-3-4-g-e.md) | Three-Chord Rock |
| 7 | P4 · E | [Position 4 — E Shape](./04-position-e-shape.md) | Fifties / Doo-Wop |
| 8 | Pair 4+5 — E + D | [Pair page](./09-pair-4-5-e-d.md) | Fifties / Doo-Wop |
| 9 | P5 · D | [Position 5 — D Shape](./05-position-d-shape.md) | Roots Rock |
| 10 | Pair 5+1o — D + C Octave | [Pair page](./10-pair-5-1-d-c.md) | Roots Rock |

## Fill rotation

| Week | Progression | Page | Focus |
|---|---|---|---|
| 1 | Pop Axis | [Fills](./fills/01-pop-axis.md) | Target the next chord's third; keep the line singable. |
| 2 | Three-Chord Pop | [Fills](./fills/02-three-chord-pop.md) | Make the V-to-IV move the high point. |
| 3 | Three-Chord Rock | [Fills](./fills/03-three-chord-rock.md) | Use pentatonic and dominant arpeggio language. |
| 4 | Fifties / Doo-Wop | [Fills](./fills/04-fifties.md) | Aim for guide tones on every chord change. |
| 5 | Roots Rock | [Fills](./fills/05-roots-rock.md) | Use the flat-seven chord and open strings. |
| 6 | Minor Pop | [Fills](./fills/06-minor-pop.md) | Resolve the minor line to the relative major. |
| 7 | 12-Bar Blues | [Fills](./fills/07-blues.md) | Build turnarounds and chromatic approaches. |

## Tempo ladder

60 → 64 → 68 → 72 → 76 → 80 → 84 → 88 → 92 → 96 → 100 → 104 → 108 → 112 → 116 → 120

Move up one rung only after three clean passes at the current tempo. If the shift is uneven, drop back one rung.

<div class="page-break"></div>

# Pop Axis — I–V–vi–IV

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

The pop/rock axis. Fills usually target the next chord's third or root, and the IV chord is the natural place to land a melodic idea.

## Keys and chords

- **C:** C – G – Am – F
- **D:** D – A – Bm – G

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- Taylor Swift — Love Story
- Oasis — Don't Look Back in Anger
- Fall Out Boy — Sugar We're Going Down (I–IV–vi–IV rotation)

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Chord-tone climb

**Key:** C · **Start position:** P2 · A · **Target:** C

Arpeggiate each chord, then use the passing tone on beat four to lean into the next chord.

```text
|C           G           |Am          F           |
G|---------5--------------|------------------------|
D|---2--5-----------------|------2--5--3-----------|
A|3-----------5--2--------|---3-----------3--5--3--|
E|------------------5--3--|5-----------------------|
Position tag: starts in P2 · A; resolves to C.
```

**Rhythmic variation:** Try the same shape with a triplet feel on the first two groups.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## Descending approach

**Key:** C · **Start position:** P2 · A · **Target:** C

Start high on each chord and walk down. The half-step motion in the last group points back to the tonic.

```text
|C           G           |Am          F           |
G|5-----------------------|------------------------|
D|---5--2-----5-----------|7-----------3-----------|
A|---------5-----5--2-----|---7--3--2-----3--------|
E|---------------------5--|------------------5--3--|
Position tag: starts in P2 · A; resolves to C.
```

**Rhythmic variation:** Play the last two groups legato and let the final note ring.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# Three-Chord Pop — I–V–IV

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

The pop/rock three-chord loop. The V-to-IV move is the strongest place for a fill because it opens the door back to I.

## Keys and chords

- **C:** C – G – F – C
- **D:** D – A – G – D

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- Jimmy Eat World — The Middle
- Coldplay — Yellow
- Third Eye Blind — Semi-Charmed Life
- Tyler Childers — Feathered Indians

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Open-string lift

**Key:** C · **Start position:** P1 · C · **Target:** C

A low-position fill that uses the open strings and a sixth on each major chord.

```text
|C           G           |F           C           |
G|---------2--------------|------------5-----------|
D|---2--5-----0-----------|---------------5--2-----|
A|3--------------2--0-----|---0--3--5-----------3--|
E|---------------------3--|1-----------------------|
Position tag: starts in P1 · C; resolves to C.
```

**Rhythmic variation:** Keep the open strings ringing where possible; mute with the right hand between chords.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## V-to-IV descent

**Key:** C · **Start position:** P2 · A · **Target:** C

A descending line that highlights the V-to-IV move. The last note sits on the fifth of the tonic.

```text
|C           G           |F           C           |
G|5-----------------------|------------------------|
D|---5--2-----5-----------|3-----------5--2--------|
A|---------5-----5--3--2--|---5--3-----------5--3--|
E|------------------------|---------5--------------|
Position tag: starts in P2 · A; resolves to C.
```

**Rhythmic variation:** Start the fill on beat two instead of beat one to make it less predictable.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# Three-Chord Rock — I–IV–V

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

The rock, country and blues workhorse. Use pentatonic and dominant arpeggio language, and leave space for the vocal.

## Keys and chords

- **G:** G – C – D – G
- **A:** A – D – E – A

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- Steve Miller Band — The Joker
- Tracy Chapman — Give Me One Reason
- Turnpike Troubadours — Every Girl

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Dominant climb

**Key:** G · **Start position:** P2 · A · **Target:** G

A broad three-chord fill. Each group climbs the chord and the final group drops back to the root.

```text
|G           C           |D           G           |
G|------------------------|------2--4--------------|
D|---------------2--5--7--|---4--------5-----------|
A|---2--5--7--3-----------|5--------------5--2-----|
E|3-----------------------|---------------------3--|
Position tag: starts in P2 · A; resolves to G.
```

**Rhythmic variation:** Use a light palm mute on the first group and let the last group open up.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## Country turnaround

**Key:** G · **Start position:** P2 · A · **Target:** G

A descending turnaround built from chord tones and one passing tone per chord.

```text
|G           C           |D           G           |
G|------------5-----4-----|7--4--2-----------------|
D|5-----4--------5-----2--|---------5--------------|
A|---5-----2--------------|------------5--2--------|
E|------------------------|------------------5--3--|
Position tag: starts in P2 · A; resolves to G.
```

**Rhythmic variation:** Try this with a shuffle feel and a short slide into the first note.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# Fifties / Doo-Wop — I–vi–IV–V

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

The 50s progression. Each chord gets a clear target note, which makes it ideal for guide-tone and arpeggio fills.

## Keys and chords

- **G:** G – Em – C – D
- **E:** E – C#m – A – B

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- The Police — Every Breath You Take
- Hoobastank — The Reason

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Guide-tone arpeggio

**Key:** G · **Start position:** P2 · A · **Target:** G

A clean arpeggio fill that follows the 50s progression. Each chord is outlined from the root up.

```text
|G           Em          |C           D           |
G|------------------4--7--|---------5--------2--4--|
D|---------5--2--5--------|---2--5--------4--------|
A|---2--5-----------------|3-----------5-----------|
E|3-----------------------|------------------------|
Position tag: starts in P2 · A; resolves to G.
```

**Rhythmic variation:** Play the same fill an octave higher for a brighter chorus.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## Relative-minor descent

**Key:** G · **Start position:** P2 · A · **Target:** G

A descending line that emphasizes the vi chord. The final group resolves to the tonic.

```text
|G           Em          |C           D           |
G|------------------------|5-----------7--4--2-----|
D|5-----------------------|---5--2--------------5--|
A|---5--2-----7-----------|---------5--------------|
E|---------5-----7--3--2--|------------------------|
Position tag: starts in P2 · A; resolves to G.
```

**Rhythmic variation:** Hold the first note of the vi chord a little longer than the others.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# Roots Rock — I–♭VII–IV

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

Mixolydian color: the flat-seven chord pulls back to the IV. Open strings and slides work especially well here.

## Keys and chords

- **D:** D – C – G – D
- **A:** A – G – D – A

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- Tyler Childers — Whitehouse Road
- The Beatles — Get Back

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Mixolydian climb

**Key:** D · **Start position:** P2 · A · **Target:** D

A roots-rock fill that uses the flat-seven chord. The open strings make the shape feel bigger than it is.

```text
|D           C           |G           D           |
G|------2--4--------------|------------7-----------|
D|---4-----------2--5--7--|---------------7--4-----|
A|5-----------3-----------|---2--5--7-----------5--|
E|------------------------|3-----------------------|
Position tag: starts in P2 · A; resolves to D.
```

**Rhythmic variation:** Slide into the flat-seven chord from a half step below.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## Flat-seven descent

**Key:** D · **Start position:** P2 · A · **Target:** D

A descending fill that makes the bVII chord the focal point. The last group walks back to the tonic.

```text
|D           C           |G           D           |
G|7-----------5-----------|------------2-----------|
D|---7--4--2-----5--2-----|5--------------4--2-----|
A|---------------------5--|---5--3--2-----------5--|
E|------------------------|------------------------|
Position tag: starts in P2 · A; resolves to D.
```

**Rhythmic variation:** Let the open D string ring under the last group.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# Minor Pop — i–III–VII–IV

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

Minor pop. The relative major is the release point, so fills often climb from the minor third to the major third of the next chord.

## Keys and chords

- **Em:** Em – G – D – A
- **Am:** Am – C – G – D

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- Oasis — Wonderwall
- Don Henley — The Boys of Summer (related i–VI–VII motion)
- Pink Floyd — Comfortably Numb (related minor motion)

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Minor climb

**Key:** Em · **Start position:** P2 · A · **Target:** Em

A minor-pop fill that climbs each chord. The V chord uses its major third, which is the harmonic-minor color.

```text
|Em          G           |D           A           |
G|------4--7--------------|------2--4--------------|
D|2--5--------------------|---4--------------2--5--|
A|---------------2--5--7--|5--------------4--------|
E|------------3-----------|------------5-----------|
Position tag: starts in P2 · A; resolves to Em.
```

**Rhythmic variation:** Play the last group with a wide vibrato and let it resolve to the tonic.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## Relative-major descent

**Key:** Em · **Start position:** P2 · A · **Target:** Em

A descending line that treats the III chord as the release point. The final group descends back to the tonic.

```text
|Em          G           |D           A           |
G|------------------------|7-----------2-----------|
D|2-----------5-----------|---7--4--2-----2--------|
A|---2-----------5--2-----|------------------4--2--|
E|------3--2-----------5--|------------------------|
Position tag: starts in P2 · A; resolves to Em.
```

**Rhythmic variation:** Start on the off-beat and aim for the third of each chord.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# 12-Bar Blues — compressed I7–IV7–I7–V7

> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.

The foundation of bass fill language. Practise shuffles, dominant arpeggios, chromatic approaches and turnarounds.

## Keys and chords

- **A:** A7 – D7 – A7 – E7
- **E:** E7 – A7 – E7 – B7

The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.

## Songs from the playlist

- Tracy Chapman — Give Me One Reason
- Jimi Hendrix — Voodoo Child (Slight Return)
- Bill Withers — Ain't No Sunshine (minor blues feel)

These are harmonic references. The fills teach the progression, not a transcription of the recording.

## Dominant arpeggio

**Key:** A · **Start position:** P2 · A · **Target:** A

A straight dominant-arpeggio fill through a compressed 12-bar. This is the basic vocabulary for blues and rock fills.

```text
|A7          D7          |A7          E7          |
G|------------------2--5--|---------------1--4--6--|
D|------2--5-----4--------|------2--5--2-----------|
A|---4--------5-----------|---4--------------------|
E|5-----------------------|5-----------------------|
Position tag: starts in P2 · A; resolves to A.
```

**Rhythmic variation:** Add a chromatic approach a half step below the first note of each group.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## Turnaround descent

**Key:** A · **Start position:** P2 · A · **Target:** A

A descending turnaround fill. The last group outlines the V chord and points back to the I.

```text
|A7          D7          |A7          E7          |
G|2-----------7--5--2-----|2-----------------------|
D|---5--2--------------4--|---5--2--4--2-----------|
A|---------4--------------|---------------5--2--4--|
E|------------------------|------------------------|
Position tag: starts in P2 · A; resolves to A.
```

**Rhythmic variation:** Use a triplet feel on the last group; it is the classic turnaround sound.

**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.

## How to use this page

1. Learn the chord chart first; sing or hum the roots.
2. Play the fill slowly over a drone or metronome.
3. Loop the progression and place the fill at the end of a 4- or 8-bar section.
4. Keep the fill short enough that it does not step on the vocal.

<div class="page-break"></div>

# Progress Log

Print this page or copy the tables into a notebook. Record the tempo you can play cleanly three times in a row.

## Ten-day cycle

| Day | Focus | Date | Tempo | Clean? | Notes |
|---|---|---|---|---|---|
| 1 | P1 · C | | | | |
| 2 | Pair 1+2 — C + A | | | | |
| 3 | P2 · A | | | | |
| 4 | Pair 2+3 — A + G | | | | |
| 5 | P3 · G | | | | |
| 6 | Pair 3+4 — G + E | | | | |
| 7 | P4 · E | | | | |
| 8 | Pair 4+5 — E + D | | | | |
| 9 | P5 · D | | | | |
| 10 | Pair 5+1o — D + C Octave | | | | |

## Fill rotation

| Week | Progression | Tempo | Clean? | Notes |
|---|---|---|---|---|
| 1 | Pop Axis | | | |
| 2 | Three-Chord Pop | | | |
| 3 | Three-Chord Rock | | | |
| 4 | Fifties / Doo-Wop | | | |
| 5 | Roots Rock | | | |
| 6 | Minor Pop | | | |
| 7 | 12-Bar Blues | | | |

## Tempo ladder

60 → 64 → 68 → 72 → 76 → 80 → 84 → 88 → 92 → 96 → 100 → 104 → 108 → 112 → 116 → 120

Move up one rung only after three clean passes. If the shift is uneven, drop back one rung.

## Weekly review

| Week | What improved | What to slow down | Next target |
|---|---|---|---|
| | | | |
