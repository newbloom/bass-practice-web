import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as T from './lib.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DATA = path.join(ROOT, 'data')
const DOCS = path.join(ROOT, 'docs')
const FILLS = path.join(DOCS, 'fills')

const readJson = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'))
const positionsData = readJson('positions.json')
const pairsData = readJson('pairs.json')
const progressionsData = readJson('progressions.json')
const fillsData = readJson('fills.json')
const routines = readJson('routines.json')

const allPositions = [...positionsData.positions, ...positionsData.upperPositions]
const positionMap = Object.fromEntries(allPositions.map((position) => [position.id, position]))
const pairMap = Object.fromEntries(pairsData.pairs.map((pair) => [pair.id, pair]))
const progressionMap = Object.fromEntries(
  progressionsData.progressions.map((progression) => [progression.id, progression]),
)
const fillMap = Object.fromEntries(fillsData.fills.map((fill) => [fill.id, fill]))

const pairFileNames = {
  'p1-p2': '06-pair-1-2-c-a.md',
  'p2-p3': '07-pair-2-3-a-g.md',
  'p3-p4': '08-pair-3-4-g-e.md',
  'p4-p5': '09-pair-4-5-e-d.md',
  'p5-p1o': '10-pair-5-1-d-c.md',
  'p1o-p2o': '11-upper-octave.md',
}

function pairFileName(pairId) {
  return pairFileNames[pairId] ?? `${pairId}.md`
}

const pbass = T.INSTRUMENTS.pbass
const mustang = T.INSTRUMENTS.mustang
const REFERENCE_ROOT = T.parseMidiNote('C2')
const referenceScale = 'major'

const problems = []
const warnings = []
const stats = { tabs: 0, notes: 0, documents: 0 }

function check(condition, message) {
  if (!condition) problems.push(message)
}

function warn(message) {
  warnings.push(message)
}

function ensureDir(directory) {
  fs.mkdirSync(directory, { recursive: true })
}

function writeDoc(relativePath, content) {
  const fullPath = path.join(DOCS, relativePath)
  ensureDir(path.dirname(fullPath))
  fs.writeFileSync(fullPath, `${content.trim()}\n`, 'utf8')
  stats.documents++
}

function midiRange(range) {
  return [T.parseMidiNote(range[0]), T.parseMidiNote(range[1])]
}

function scaleRangeForPosition(position) {
  return position.id === 'p5' ? ['C3', 'G3'] : ['C2', 'C3']
}

function eventsFromNotes(notes, noteValue = 0.5, extras = {}) {
  return notes.map((note, index) => ({
    ...note,
    beat: index * noteValue,
    duration: noteValue,
    ...extras,
  }))
}

function render(events, options = {}) {
  stats.tabs++
  stats.notes += events.length
  for (const event of events) {
    check(event.fret >= 0 && event.fret <= pbass.frets, `P Bass fret out of range: ${event.fret}`)
    check(event.fret <= mustang.frets, `Mustang fret out of range: ${event.fret} (${T.midiName(event.midi)})`)
    const expectedMidi = pbass.strings[event.string]?.midi + event.fret
    check(expectedMidi === event.midi, `MIDI mismatch at string ${event.string} fret ${event.fret}`)
  }
  return T.tabBlock(events, { instrument: pbass, ...options })
}

function chordLabelEvents(labels) {
  return labels.map((label) => ({ beat: label.beat, label: label.label }))
}

function positionInventory(position) {
  const [low, high] = midiRange(scaleRangeForPosition(position))
  const pitches = T.scalePitches(REFERENCE_ROOT, referenceScale, low, high)
  return { pitches, low, high }
}

function positionScaleEvents(position, scaleName = 'major') {
  const { low, high } = positionInventory(position)
  const pitches = T.scalePitches(REFERENCE_ROOT, scaleName, low, high)
  const placed = T.placePitches(pitches, position.box, pbass, {
    strict: true,
    preferOpen: position.openStrings,
  })
  return eventsFromNotes(placed)
}

function warmupEvents(position) {
  const specs = []
  for (let string = 0; string < pbass.strings.length; string++) {
    for (let fret = position.core[0]; fret <= position.core[1]; fret++) {
      specs.push({ string, fret })
    }
  }
  return eventsFromNotes(T.exactNotes(specs, pbass))
}

function diatonicIntervalEvents(position, step, scaleName = 'major') {
  const { low, high } = positionInventory(position)
  const pitches = T.scalePitches(REFERENCE_ROOT, scaleName, low, high)
  const paired = T.diatonicPairs(pitches, step)
  const placed = T.placePitches(paired, position.box, pbass, {
    strict: true,
    preferOpen: position.openStrings,
  })
  return eventsFromNotes(placed)
}

function sequenceEvents(position, group) {
  const { low, high } = positionInventory(position)
  const pitches = T.scalePitches(REFERENCE_ROOT, referenceScale, low, high)
  const sequence = T.sequencePitches(pitches, group)
  const placed = T.placePitches(sequence, position.box, pbass, {
    strict: true,
    preferOpen: position.openStrings,
  })
  return eventsFromNotes(placed)
}

function triadCycle(position) {
  const chords = ['C', 'F', 'G', 'Am']
  const events = []
  const labels = []
  chords.forEach((symbol, chordIndex) => {
    const found = T.findChordInBox(symbol, position.box, pbass)
    if (!found) return
    const pitches = [...found.pitches]
    const octave = found.rootMidi + 12
    if (T.candidatesFor(octave, pbass, position.box).length > 0) pitches.push(octave)
    const placed = T.placePitches(pitches, position.box, pbass, {
      strict: true,
      preferOpen: position.openStrings,
    })
    labels.push({ beat: chordIndex * 2, label: symbol })
    placed.forEach((note, noteIndex) => {
      events.push({ ...note, beat: chordIndex * 2 + noteIndex * 0.5, duration: 0.5 })
    })
  })
  return { events, labels }
}

function inversionEvents(position) {
  const found = T.findChordInBox('C', position.box, pbass)
  if (!found) return null
  const root = found.rootMidi
  const third = root + 4
  const fifth = root + 7
  const shapes = [
    [root, third, fifth, root + 12],
    [third, fifth, root + 12, third + 12],
    [fifth, root + 12, third + 12, fifth + 12],
  ]
  const notes = []
  const labels = []
  for (let index = 0; index < shapes.length; index++) {
    const pitches = shapes[index]
    if (!pitches.every((midi) => T.candidatesFor(midi, pbass, position.box).length > 0)) {
      return null
    }
    const placed = T.placePitches(pitches, position.box, pbass, {
      strict: true,
      preferOpen: position.openStrings,
    })
    labels.push({ beat: notes.length * 0.5, label: ['root', '1st', '2nd'][index] })
    notes.push(...placed)
  }
  return { events: eventsFromNotes(notes), labels }
}

function pairScalePitches(pair) {
  const [low, high] = midiRange(pair.range)
  return T.scalePitches(REFERENCE_ROOT, referenceScale, low, high)
}

function pairEvents(pair, variant) {
  const lower = positionMap[pair.lower]
  const upper = positionMap[pair.upper]
  check(lower, `Pair ${pair.id} missing lower position ${pair.lower}`)
  check(upper, `Pair ${pair.id} missing upper position ${pair.upper}`)
  const pitches = pairScalePitches(pair)
  const lowerPitches = variant === 'up-down' ? pitches : [...pitches].reverse()
  const upperPitches = variant === 'up-down' ? [...pitches].reverse() : pitches
  const lowerPlaced = T.placePitches(lowerPitches, lower.box, pbass, {
    strict: true,
    preferOpen: lower.openStrings,
  })
  const upperPlaced = T.placePitches(upperPitches, upper.box, pbass, {
    strict: true,
    preferOpen: upper.openStrings,
  })
  const combined = [...lowerPlaced, ...upperPlaced]
  const shiftBeat = lowerPlaced.length * 0.5
  const pivot = lowerPlaced[lowerPlaced.length - 1]
  const next = upperPlaced[0]
  check(
    pivot.midi === next.midi,
    `Pair ${pair.id} ${variant}: pivot mismatch ${T.midiName(pivot.midi)} vs ${T.midiName(next.midi)}`,
  )
  return { events: eventsFromNotes(combined), shiftBeat, pivot }
}

function pairTriadEvents(pair) {
  const lower = positionMap[pair.lower]
  const upper = positionMap[pair.upper]
  const lowerChord = T.findChordInBox('C', lower.box, pbass)
  const upperChord = T.findChordInBox('C', upper.box, pbass)
  if (!lowerChord || !upperChord) return null
  const upPitches = [...lowerChord.pitches]
  if (T.candidatesFor(lowerChord.rootMidi + 12, pbass, lower.box).length > 0) {
    upPitches.push(lowerChord.rootMidi + 12)
  }
  const downPitches = [...upperChord.pitches].reverse()
  const lowerPlaced = T.placePitches(upPitches, lower.box, pbass, {
    strict: true,
    preferOpen: lower.openStrings,
  })
  const upperPlaced = T.placePitches(downPitches, upper.box, pbass, {
    strict: true,
    preferOpen: upper.openStrings,
  })
  const combined = [...lowerPlaced, ...upperPlaced]
  const shiftBeat = lowerPlaced.length * 0.5
  return { events: eventsFromNotes(combined), shiftBeat }
}

function pairIntervalEvents(pair) {
  const lower = positionMap[pair.lower]
  const upper = positionMap[pair.upper]
  const pitches = pairScalePitches(pair)
  const pairs = T.diatonicPairs(pitches, 2)
  const lowerPlaced = T.placePitches(pairs, lower.box, pbass, {
    strict: true,
    preferOpen: lower.openStrings,
  })
  const upperPlaced = T.placePitches([...pairs].reverse(), upper.box, pbass, {
    strict: true,
    preferOpen: upper.openStrings,
  })
  const combined = [...lowerPlaced, ...upperPlaced]
  const shiftBeat = lowerPlaced.length * 0.5
  return { events: eventsFromNotes(combined), shiftBeat }
}

function chooseFillRootMidi(symbol, degrees, box, instrument, targetFret, avoidOpen) {
  const chord = T.chordInfo(symbol)
  const pc = T.parseNote(chord.root)
  const candidates = []
  for (let rootMidi = 28; rootMidi <= 60; rootMidi++) {
    if (T.mod12(rootMidi) !== pc) continue
    const pitches = degrees.map((degree) => rootMidi + degree)
    if (!pitches.every((midi) => T.candidatesFor(midi, instrument, box).length > 0)) continue
    let placed
    try {
      placed = T.placePitches(pitches, box, instrument, {
        strict: false,
        preferredBox: box,
        avoidOpen,
      })
    } catch {
      continue
    }
    const frets = placed.map((note) => note.fret)
    const averageFret = frets.reduce((sum, fret) => sum + fret, 0) / frets.length
    const span = Math.max(...frets) - Math.min(...frets)
    const distance = Math.abs(averageFret - targetFret)
    const openCount = avoidOpen ? frets.filter((fret) => fret === 0).length : 0
    candidates.push({
      rootMidi,
      averageFret,
      score: span * 2 + distance + openCount * 4,
    })
  }
  if (candidates.length === 0) return T.chordRootMidi(symbol, 36, 55)
  candidates.sort((a, b) => a.score - b.score || a.averageFret - b.averageFret)
  return candidates[0].rootMidi
}

function fillEvents(fill) {
  const progression = progressionMap[fill.progressionId]
  check(progression, `Fill ${fill.id} has unknown progression ${fill.progressionId}`)
  const keyEntry = progression?.keys.find((entry) => entry.key === fill.key)
  check(keyEntry, `Fill ${fill.id} has key ${fill.key} not in progression ${fill.progressionId}`)
  if (!keyEntry) return null
  const start = positionMap[fill.startPosition]
  check(start, `Fill ${fill.id} has unknown start position ${fill.startPosition}`)
  const fillBox = [
    Math.max(0, start.box[0] - 2),
    Math.min(pbass.frets, start.box[1] + 3),
  ]
  check(fill.groups.length * 2 === fill.bars * 4, `Fill ${fill.id}: group count does not match ${fill.bars} bars`)
  for (const group of fill.groups) {
    check(group.degrees.length === 4, `Fill ${fill.id}: each group should have four eighth notes`)
  }
  const midis = []
  const labels = []
  const chordPcs = new Set()
  fill.groups.forEach((group, groupIndex) => {
    const symbol = keyEntry.chords[group.chord]
    check(symbol, `Fill ${fill.id} group ${groupIndex} has invalid chord index ${group.chord}`)
    const chord = T.chordInfo(symbol)
    const rootMidi = chooseFillRootMidi(
      symbol,
      group.degrees,
      fillBox,
      pbass,
      (start.core[0] + start.core[1]) / 2,
      !start.openStrings,
    )
    for (const interval of chord.intervals) chordPcs.add(T.mod12(rootMidi + interval))
    labels.push({ beat: groupIndex * 2, label: symbol })
    group.degrees.forEach((degree, noteIndex) => {
      const midi = rootMidi + degree
      midis.push({ midi, beat: groupIndex * 2 + noteIndex * 0.5 })
    })
  })
  const placed = T.placePitches(
    midis.map((entry) => entry.midi),
    fillBox,
    pbass,
    {
      strict: false,
      preferredBox: start.box,
      avoidOpen: !start.openStrings,
    },
  )
  const events = placed.map((note, index) => ({ ...note, beat: midis[index].beat, duration: 0.5 }))
  const last = events[events.length - 1]
  const targetChord = T.chordInfo(fill.target)
  const targetRootPc = T.parseNote(targetChord.root)
  const targetPcs = new Set(targetChord.intervals.map((interval) => T.mod12(targetRootPc + interval)))
  check(
    targetPcs.has(T.mod12(last.midi)),
    `Fill ${fill.id} last note ${T.midiName(last.midi)} is not a chord tone of ${fill.target}`,
  )
  const scaleName = progression.scale
  const keyRootName = keyEntry.key.replace(/m$/, '')
  const allowed = new Set([
    ...T.scalePcs(keyRootName, scaleName),
    ...chordPcs,
  ])
  for (const event of events) {
    check(
      allowed.has(T.mod12(event.midi)),
      `Fill ${fill.id} note ${T.midiName(event.midi)} is outside ${keyEntry.key} ${scaleName} / chord tones`,
    )
  }
  return { events, labels, keyEntry, progression, start }
}

function positionDoc(position) {
  const lines = []
  lines.push(`# ${position.name}`)
  lines.push('')
  lines.push('> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`; do not edit this page by hand.')
  lines.push('')
  lines.push(`**Shape:** ${position.shape} · **Fret box:** ${position.box[0]}–${position.box[1]} · **Core:** ${position.core[0]}–${position.core[1]} · **Stretch:** ${position.stretch}`)
  lines.push('')
  lines.push(position.character)
  lines.push('')
  lines.push('## At a glance')
  lines.push('')
  lines.push('| | |')
  lines.push('|---|---|')
  lines.push(`| Position | ${position.number} (${position.shape} shape) |`)
  lines.push(`| Fret box | ${position.box[0]}–${position.box[1]} |`)
  lines.push(`| Roots | ${position.roots.map((root) => `${root.note} on ${root.string}${root.fret}`).join('; ')} |`)
  lines.push(`| P Bass | 20 frets; all notes in this box fit |`)
  lines.push(`| Mustang | ${position.mustang} |`)
  lines.push('')

  lines.push('## Warm-up')
  lines.push('')
  lines.push('Chromatic 1-2-3-4 in the core of the shape. One string at a time, eighth notes.')
  lines.push('')
  const warmup = warmupEvents(position)
  lines.push(render(warmup, { caption: `Frets ${position.core[0]}–${position.core[1]} on each string.` }))
  lines.push('')

  const scaleRange = scaleRangeForPosition(position)
  lines.push('## C major scale')
  lines.push('')
  lines.push('Straight up and down. Say the note names or scale degrees as you play.')
  lines.push('')
  const major = positionScaleEvents(position, 'major')
  lines.push(render(major, { caption: `C major ${scaleRange[0]}–${scaleRange[1]} in the ${position.shape} shape.` }))
  if (position.id === 'p5') {
    lines.push('')
    lines.push('_Only a fragment of the scale fits in this high position. Use Pair 5+1o for the octave connection._')
  }
  lines.push('')

  const thirds = diatonicIntervalEvents(position, 2, 'major')
  lines.push('### In thirds')
  lines.push('')
  lines.push('Up a third, down a step. Keep the shift smooth and let the metronome carry the time.')
  lines.push('')
  lines.push(render(thirds, { caption: 'Diatonic thirds.' }))
  lines.push('')

  const seq = sequenceEvents(position, [0, 1, 2, 3])
  lines.push('### 1-2-3-4 sequence')
  lines.push('')
  lines.push('Groups of four climbing through the scale. This is a finger-independence drill, not a speed contest.')
  lines.push('')
  lines.push(render(seq, { caption: '1-2-3-4 groups.' }))
  lines.push('')

  lines.push('## C major pentatonic')
  lines.push('')
  lines.push('Five notes, no half steps. Use this shape for fills and melodic lines.')
  lines.push('')
  const pentatonic = positionScaleEvents(position, 'majorPentatonic')
  lines.push(render(pentatonic, { caption: 'C major pentatonic.' }))
  lines.push('')

  lines.push('## Triads')
  lines.push('')
  lines.push('Representative triads in the shape. Play each one as an arpeggio and listen for the chord quality.')
  lines.push('')
  const triads = triadCycle(position)
  if (triads.events.length > 0) {
    lines.push(render(triads.events, { chordLabels: triads.labels, caption: 'C, F, G and Am triads.' }))
  } else {
    lines.push('_No complete triads fit in this box. Use the pair file to connect to the next shape._')
  }
  lines.push('')

  const inversions = inversionEvents(position)
  if (inversions) {
    lines.push('### C triad inversions')
    lines.push('')
    lines.push('Root position, first inversion, second inversion. The top note of each shape is the next inversion’s starting point.')
    lines.push('')
    lines.push(render(inversions.events, { chordLabels: inversions.labels, caption: 'C major inversions.' }))
    lines.push('')
  }

  lines.push('## Interval skipping')
  lines.push('')
  lines.push('Diatonic intervals inside the shape. Keep the skipped string quiet with the right hand.')
  lines.push('')
  const fourths = diatonicIntervalEvents(position, 3, 'major')
  lines.push('### Diatonic fourths')
  lines.push('')
  lines.push(render(fourths, { caption: 'Diatonic fourths.' }))
  lines.push('')

  lines.push('## Combine with the next position')
  lines.push('')
  const pair = pairMap[position.pair]
  if (pair) {
    lines.push(`Next: [${pair.name}](./${pairFileName(pair.id)}).`)
    lines.push('')
    lines.push(pair.shiftNote)
  } else {
    lines.push('This position is the top of the cycle. Use the upper-octave page to continue.')
  }
  lines.push('')

  lines.push('## Checklist')
  lines.push('')
  lines.push('- [ ] Warm-up clean at 60 BPM.')
  lines.push('- [ ] C major scale up and down without looking at the fretboard.')
  lines.push('- [ ] Thirds even; no accent on the string crossing.')
  lines.push('- [ ] Triads clean; each note rings for its full value.')
  lines.push('- [ ] Fourth skipping accurate at a slow tempo.')
  lines.push('- [ ] Fill of the week played over the progression, not just as a lick.')
  lines.push('')
  lines.push('## Tempo log')
  lines.push('')
  lines.push('| Date | Warm-up | Scale | Thirds | Triads | Intervals | Fill | Notes |')
  lines.push('|---|---|---|---|---|---|---|---|')
  lines.push('| | | | | | | | |')
  lines.push('')
  return lines.join('\n')
}

function pairDoc(pair) {
  const lines = []
  const lower = positionMap[pair.lower]
  const upper = positionMap[pair.upper]
  const variantA = pairEvents(pair, 'up-down')
  const variantB = pairEvents(pair, 'down-up')
  lines.push(`# ${pair.name}`)
  lines.push('')
  lines.push('> Generated from `data/pairs.json`. Edit the data file and run `node scripts/build-docs.mjs`.')
  lines.push('')
  lines.push(pair.description)
  lines.push('')
  lines.push('## The overlap')
  lines.push('')
  lines.push('| | |')
  lines.push('|---|---|')
  lines.push(`| Lower | ${lower.name} (${lower.box[0]}–${lower.box[1]}) |`)
  lines.push(`| Upper | ${upper.name} (${upper.box[0]}–${upper.box[1]}) |`)
  lines.push(`| Shared range | ${pair.range[0]}–${pair.range[1]} |`)
  lines.push(`| Shift | ${pair.shiftNote} |`)
  lines.push('')
  lines.push('The two shapes cover the same pitches with different fingerings. Play the pair slowly enough that the shift is inaudible.')
  lines.push('')

  lines.push('## A) Up lower → Down upper')
  lines.push('')
  lines.push('Ascend in the lower shape, shift on the pivot, then descend in the upper shape.')
  lines.push('')
  lines.push(
    render(variantA.events, {
      caption: `Shift at beat ${variantA.shiftBeat} (${T.midiName(variantA.pivot.midi)}).`,
    }),
  )
  lines.push('')

  lines.push('## B) Down lower → Up upper')
  lines.push('')
  lines.push('Descend in the lower shape, shift on the pivot, then ascend in the upper shape.')
  lines.push('')
  lines.push(
    render(variantB.events, {
      caption: `Shift at beat ${variantB.shiftBeat} (${T.midiName(variantB.pivot.midi)}).`,
    }),
  )
  lines.push('')

  const triad = pairTriadEvents(pair)
  if (triad) {
    lines.push('## Triad version')
    lines.push('')
    lines.push('C major triad up the lower shape, down the upper shape. Name the chord tone on every note.')
    lines.push('')
    lines.push(render(triad.events, { caption: `Shift at beat ${triad.shiftBeat}.` }))
    lines.push('')
  }

  const interval = pairIntervalEvents(pair)
  lines.push('## Interval version')
  lines.push('')
  lines.push('Diatonic thirds up the lower shape, down the upper shape. The shift happens on the last note of the first pass.')
  lines.push('')
  lines.push(render(interval.events, { caption: `Shift at beat ${interval.shiftBeat}.` }))
  lines.push('')

  lines.push('## Shift checklist')
  lines.push('')
  lines.push('- [ ] The pivot note is held for its full value.')
  lines.push('- [ ] The hand moves on the beat, not before it.')
  lines.push('- [ ] The volume does not dip during the shift.')
  lines.push('- [ ] The second shape uses its own fingering, not a copy of the first.')
  lines.push('- [ ] Both directions are equally clean.')
  lines.push('')
  lines.push('## Tempo log')
  lines.push('')
  lines.push('| Date | Up/Down | Down/Up | Triads | Intervals | Notes |')
  lines.push('|---|---|---|---|---|---|')
  lines.push('| | | | | | |')
  lines.push('')
  return lines.join('\n')
}

function upperDoc() {
  const lines = []
  lines.push('# Upper Octave')
  lines.push('')
  lines.push('> Generated from `data/positions.json`. Edit the data file and run `node scripts/build-docs.mjs`.')
  lines.push('')
  lines.push('The CAGED cycle repeats at fret 12. On a 19-fret Mustang, the upper shapes run out of neck sooner than on a 20-fret P Bass. These are extension exercises, not part of the core five-position rotation.')
  lines.push('')

  for (const id of ['p1o', 'p2o', 'p3o']) {
    const position = positionMap[id]
    const range = id === 'p3o' ? ['C4', 'D4'] : ['C3', 'C4']
    const [low, high] = midiRange(range)
    const pitches = T.scalePitches(REFERENCE_ROOT, 'major', low, high)
    const placed = T.placePitches(pitches, position.box, pbass, { strict: true })
    const events = eventsFromNotes(placed)
    lines.push(`## ${position.name}`)
    lines.push('')
    lines.push(`${position.character}`)
    lines.push('')
    lines.push(`- Box: ${position.box[0]}–${position.box[1]}`)
    lines.push(`- Roots: ${position.roots.map((root) => `${root.note} on ${root.string}${root.fret}`).join('; ')}`)
    lines.push(`- Mustang: ${position.mustang}`)
    lines.push('')
    if (id === 'p3o') {
      lines.push('The tab below shows the playable C4–D4 fragment. The 20th-fret C on the E string is a separate P Bass anchor; the Mustang omits it.')
      lines.push('')
    }
    lines.push(render(events, { caption: `C major, ${range[0]}–${range[1]}.` }))
    lines.push('')
  }

  lines.push('## Upper pair — 1o + 2o')
  lines.push('')
  const pair = pairMap['p1o-p2o']
  if (pair) {
    const variant = pairEvents(pair, 'up-down')
    lines.push('Up the upper C shape, down the upper A shape. This is the same exercise as Pair 1+2, one octave higher.')
    lines.push('')
    lines.push(render(variant.events, { caption: `Shift at beat ${variant.shiftBeat}.` }))
    lines.push('')
  }

  lines.push('## Mustang notes')
  lines.push('')
  lines.push('- The 20th-fret C in the upper G shape is P Bass only.')
  lines.push('- On the Mustang, use the C4 root on the G string and omit the 20th-fret E-string note.')
  lines.push('- The upper D and E shapes are out of range on both basses; use the upper C and A shapes for high fills.')
  lines.push('')
  return lines.join('\n')
}

function fillDoc(progression) {
  const lines = []
  lines.push(`# ${progression.name} — ${progression.display}`)
  lines.push('')
  lines.push('> Generated from `data/progressions.json` and `data/fills.json`. Edit the data files and run `node scripts/build-docs.mjs`.')
  lines.push('')
  lines.push(progression.description)
  lines.push('')
  lines.push('## Keys and chords')
  lines.push('')
  for (const entry of progression.keys) {
    lines.push(`- **${entry.key}:** ${entry.chords.join(' – ')}`)
  }
  lines.push('')
  lines.push('The tabs below are written in the first key shown. To use the second key, move the whole shape so the root lands on the new key, or transpose the chord chart and use the same fret pattern.')
  lines.push('')
  lines.push('## Songs from the playlist')
  lines.push('')
  for (const song of progression.songs) lines.push(`- ${song}`)
  lines.push('')
  lines.push('These are harmonic references. The fills teach the progression, not a transcription of the recording.')
  lines.push('')

  for (const fillId of progression.fills) {
    const fill = fillMap[fillId]
    check(fill, `Progression ${progression.id} references missing fill ${fillId}`)
    if (!fill) continue
    const data = fillEvents(fill)
    if (!data) continue
    lines.push(`## ${fill.name}`)
    lines.push('')
    lines.push(`**Key:** ${fill.key} · **Start position:** ${data.start.shortName} · **Target:** ${fill.target}`)
    lines.push('')
    lines.push(fill.description)
    lines.push('')
    lines.push(render(data.events, { chordLabels: data.labels, caption: `Position tag: starts in ${data.start.shortName}; resolves to ${fill.target}.` }))
    lines.push('')
    lines.push(`**Rhythmic variation:** ${fill.variation}`)
    lines.push('')
    lines.push('**Practice loop:** play the two-bar fill over the progression, then repeat it three times without stopping. On the fourth pass, change one note and keep the rhythm.')
    lines.push('')
  }

  lines.push('## How to use this page')
  lines.push('')
  lines.push('1. Learn the chord chart first; sing or hum the roots.')
  lines.push('2. Play the fill slowly over a drone or metronome.')
  lines.push('3. Loop the progression and place the fill at the end of a 4- or 8-bar section.')
  lines.push('4. Keep the fill short enough that it does not step on the vocal.')
  lines.push('')
  return lines.join('\n')
}

function readmeDoc() {
  const lines = []
  lines.push('# Bass Practice Routines')
  lines.push('')
  lines.push('A data-first practice book for P Bass and Mustang Bass. The Markdown pages are generated from the JSON files in `data/`; the same data can power a web app later.')
  lines.push('')
  lines.push('## Run the build')
  lines.push('')
  lines.push('```bash')
  lines.push('node practice-routines/scripts/build-docs.mjs')
  lines.push('```')
  lines.push('')
  lines.push('The build validates every tab before writing. It checks pitch spelling, fret range, pair pivots and fill targets. If a note is wrong, the build fails instead of writing a bad page.')
  lines.push('')
  lines.push('## What is here')
  lines.push('')
  lines.push('- Five CAGED positions in C major')
  lines.push('- Adjacent-position pairs with up/down and down/up variants')
  lines.push('- Upper-octave extensions')
  lines.push('- Seven progression-based fill pages drawn from the cover playlist')
  lines.push('- A practice log and a printable pack')
  lines.push('')
  lines.push('## Progression selection')
  lines.push('')
  lines.push('These seven progressions were chosen because they recur across the cover playlist and cover the main fill situations: pop, rock, country/roots, minor and blues.')
  lines.push('')
  lines.push('| Progression | Keys | Playlist anchors |')
  lines.push('|---|---|---|')
  for (const progression of progressionsData.progressions) {
    const keys = progression.keys.map((entry) => entry.key).join(', ')
    lines.push(`| ${progression.name} (${progression.display}) | ${keys} | ${progression.songs.slice(0, 3).join('; ')} |`)
  }
  lines.push('')
  lines.push('## Start here')
  lines.push('')
  lines.push('1. Read the position map and pick today’s shape.')
  lines.push('2. Play the warm-up, scale, triads and intervals on that position page.')
  lines.push('3. On pair days, play both directions: up the lower shape then down the upper, and down the lower then up the upper.')
  lines.push('4. Finish with the fill of the week from the matching progression page.')
  lines.push('5. Log the tempo and move up one rung only when the shift is clean three times.')
  lines.push('')
  lines.push('## The five-position system')
  lines.push('')
  lines.push('This book uses **CAGED order**: C = Position 1, A = Position 2, G = Position 3, E = Position 4, D = Position 5. Some methods number E = 1, D = 2, C = 3, A = 4, G = 5. The shapes are the same; only the labels change.')
  lines.push('')
  lines.push('| Position | Shape | C major box | Main roots |')
  lines.push('|---|---|---|---|')
  for (const position of positionsData.positions) {
    lines.push(`| ${position.number} | ${position.shape} | ${position.box[0]}–${position.box[1]} | ${position.roots.map((root) => root.note).join(', ')} |`)
  }
  lines.push('')
  lines.push('The positions are shapes, not fixed fret regions. Each shape overlaps its neighbours, and the pair pages use that overlap as the shift point.')
  lines.push('')
  lines.push('If you use a method that starts with the E shape, this is the translation:')
  lines.push('')
  lines.push('| This book | E-shape-first method |')
  lines.push('|---|---|')
  lines.push('| 1 (C) | 3 |')
  lines.push('| 2 (A) | 4 |')
  lines.push('| 3 (G) | 5 |')
  lines.push('| 4 (E) | 1 |')
  lines.push('| 5 (D) | 2 |')
  lines.push('')
  lines.push('## Session template')
  lines.push('')
  lines.push('| Block | Time | What to do |')
  lines.push('|---|---:|---|')
  for (const block of routines.session.blocks) {
    lines.push(`| ${block.name} | ${block.minutes} min | ${block.detail} |`)
  }
  lines.push('')
  lines.push(routines.tempoRule)
  lines.push('')
  lines.push('## Ten-day rotation')
  lines.push('')
  lines.push('| Day | Focus | Fill progression |')
  lines.push('|---|---|---|')
  for (const day of routines.cycle) {
    const focus = day.type === 'position' ? positionMap[day.focus]?.shortName : pairMap[day.focus]?.name
    const progression = progressionMap[day.fillProgression]
    lines.push(`| ${day.day} | ${focus} | ${progression?.name ?? day.fillProgression} |`)
  }
  lines.push('')
  lines.push('## Seven-week fill rotation')
  lines.push('')
  lines.push('| Week | Progression | Focus |')
  lines.push('|---|---|---|')
  for (const week of routines.fillRotation) {
    const progression = progressionMap[week.progressionId]
    lines.push(`| ${week.week} | ${progression?.name ?? week.progressionId} | ${week.focus} |`)
  }
  lines.push('')
  lines.push('## Tab legend')
  lines.push('')
  lines.push('Strings are printed G–D–A–E, top to bottom. Numbers are frets. Each column is an eighth note unless the page says otherwise.')
  lines.push('')
  lines.push('| Symbol | Meaning |')
  lines.push('|---|---|')
  lines.push('| `h` | hammer-on |')
  lines.push('| `p` | pull-off |')
  lines.push('| `/` | slide up |')
  lines.push('| `\\` | slide down |')
  lines.push('| `~` | vibrato |')
  lines.push('| `x` | ghost note |')
  lines.push('| `( )` | optional note |')
  lines.push('')
  lines.push('The generated tabs are plain eighth-note grids, so the technique symbols are used in the written variations rather than printed in every grid.')
  lines.push('')
  lines.push('## Instruments')
  lines.push('')
  lines.push('| Instrument | Scale | Frets | Note |')
  lines.push('|---|---|---|---|')
  lines.push('| P Bass | 34-inch | 20 | More sustain; use it for long-note fills and octaves. |')
  lines.push('| Mustang Bass | 30-inch | 19 | Easier stretches; omit 20th-fret notes. |')
  lines.push('')
  lines.push('## File index')
  lines.push('')
  lines.push('- Positions: [1 C](./01-position-c-shape.md) · [2 A](./02-position-a-shape.md) · [3 G](./03-position-g-shape.md) · [4 E](./04-position-e-shape.md) · [5 D](./05-position-d-shape.md)')
  lines.push('- Pairs: [1+2](./06-pair-1-2-c-a.md) · [2+3](./07-pair-2-3-a-g.md) · [3+4](./08-pair-3-4-g-e.md) · [4+5](./09-pair-4-5-e-d.md) · [5+1o](./10-pair-5-1-d-c.md)')
  lines.push('- [Upper octave](./11-upper-octave.md)')
  lines.push('- [Ten-day routine](./12-routine.md)')
  lines.push('- Fills: [Pop axis](./fills/01-pop-axis.md) · [Three-chord pop](./fills/02-three-chord-pop.md) · [Three-chord rock](./fills/03-three-chord-rock.md) · [Fifties](./fills/04-fifties.md) · [Roots rock](./fills/05-roots-rock.md) · [Minor pop](./fills/06-minor-pop.md) · [Blues](./fills/07-blues.md)')
  lines.push('- [Progress log](./progress-log.md)')
  lines.push('- [Print pack](./print-pack.md) — everything in one printable file')
  lines.push('')
  lines.push('## Printing')
  lines.push('')
  lines.push('Print `print-pack.md` for the whole book, or print individual pages from a Markdown viewer. The page-break markers are HTML comments-friendly and are ignored by viewers that do not style them.')
  lines.push('')
  lines.push('## Source of truth')
  lines.push('')
  lines.push('Edit the JSON in `data/`, not the generated Markdown. The build script is `scripts/build-docs.mjs`; the music and tab helpers are in `scripts/lib.mjs`.')
  lines.push('')
  lines.push('## Web app later')
  lines.push('')
  lines.push('The JSON files are already shaped like content for a web app: positions, pairs, progressions, fills and routines are separate records. A future app can read the same data, render `fills/*.json` events with a fretboard/tab component, and generate the Markdown with the same build script. No parsing of ASCII tab is required.')
  lines.push('')
  return lines.join('\n')
}

function routineDoc() {
  const lines = []
  lines.push('# Ten-Day Routine')
  lines.push('')
  lines.push('> Generated from `data/routines.json`. Edit the data file and run `node scripts/build-docs.mjs`.')
  lines.push('')
  lines.push('The cycle alternates a single-position day with an adjacent-pair day. That gives every shape its own deep-practice session and every overlap its own shift session.')
  lines.push('')
  lines.push('## Single-position day — 30 minutes')
  lines.push('')
  lines.push('| Block | Time | What to do |')
  lines.push('|---|---:|---|')
  for (const block of routines.session.blocks) {
    lines.push(`| ${block.name} | ${block.minutes} min | ${block.detail} |`)
  }
  lines.push('')
  lines.push('## Pair day — 30 minutes')
  lines.push('')
  lines.push('| Block | Time | What to do |')
  lines.push('|---|---:|---|')
  for (const block of routines.session.pairBlocks) {
    lines.push(`| ${block.name} | ${block.minutes} min | ${block.detail} |`)
  }
  lines.push('')
  lines.push('## Adapt the session')
  lines.push('')
  lines.push(`- **20 minutes:** ${routines.session.shortSession}`)
  lines.push(`- **45 minutes:** ${routines.session.longSession}`)
  lines.push('')
  lines.push('## The cycle')
  lines.push('')
  lines.push('| Day | Focus | Page | Fill progression |')
  lines.push('|---|---|---|---|')
  for (const day of routines.cycle) {
    if (day.type === 'position') {
      const position = positionMap[day.focus]
      lines.push(`| ${day.day} | ${position?.shortName ?? day.focus} | [${position?.name ?? day.focus}](./${position ? `0${position.number}-position-${position.shape.toLowerCase()}-shape.md` : ''}) | ${progressionMap[day.fillProgression]?.name ?? day.fillProgression} |`)
    } else {
      const pair = pairMap[day.focus]
      lines.push(`| ${day.day} | ${pair?.name ?? day.focus} | [Pair page](./${pairFileName(day.focus)}) | ${progressionMap[day.fillProgression]?.name ?? day.fillProgression} |`)
    }
  }
  lines.push('')
  lines.push('## Fill rotation')
  lines.push('')
  lines.push('| Week | Progression | Page | Focus |')
  lines.push('|---|---|---|---|')
  const progressionFiles = {
    'pop-axis': 'fills/01-pop-axis.md',
    'three-chord-pop': 'fills/02-three-chord-pop.md',
    'three-chord-rock': 'fills/03-three-chord-rock.md',
    fifties: 'fills/04-fifties.md',
    'roots-rock': 'fills/05-roots-rock.md',
    'minor-pop': 'fills/06-minor-pop.md',
    blues: 'fills/07-blues.md',
  }
  for (const week of routines.fillRotation) {
    const progression = progressionMap[week.progressionId]
    lines.push(`| ${week.week} | ${progression?.name ?? week.progressionId} | [Fills](./${progressionFiles[week.progressionId]}) | ${week.focus} |`)
  }
  lines.push('')
  lines.push('## Tempo ladder')
  lines.push('')
  lines.push(routines.tempoLadder.join(' → '))
  lines.push('')
  lines.push(routines.tempoRule)
  lines.push('')
  return lines.join('\n')
}

function progressLogDoc() {
  const lines = []
  lines.push('# Progress Log')
  lines.push('')
  lines.push('Print this page or copy the tables into a notebook. Record the tempo you can play cleanly three times in a row.')
  lines.push('')
  lines.push('## Ten-day cycle')
  lines.push('')
  lines.push('| Day | Focus | Date | Tempo | Clean? | Notes |')
  lines.push('|---|---|---|---|---|---|')
  for (const day of routines.cycle) {
    const focus = day.type === 'position' ? positionMap[day.focus]?.shortName : pairMap[day.focus]?.name
    lines.push(`| ${day.day} | ${focus} | | | | |`)
  }
  lines.push('')
  lines.push('## Fill rotation')
  lines.push('')
  lines.push('| Week | Progression | Tempo | Clean? | Notes |')
  lines.push('|---|---|---|---|---|')
  for (const week of routines.fillRotation) {
    const progression = progressionMap[week.progressionId]
    lines.push(`| ${week.week} | ${progression?.name ?? week.progressionId} | | | |`)
  }
  lines.push('')
  lines.push('## Tempo ladder')
  lines.push('')
  lines.push(routines.tempoLadder.join(' → '))
  lines.push('')
  lines.push('Move up one rung only after three clean passes. If the shift is uneven, drop back one rung.')
  lines.push('')
  lines.push('## Weekly review')
  lines.push('')
  lines.push('| Week | What improved | What to slow down | Next target |')
  lines.push('|---|---|---|---|')
  lines.push('| | | | |')
  lines.push('')
  return lines.join('\n')
}

function printPack(files) {
  const chunks = ['# Bass Practice — Print Pack', '', 'Generated from the same data as the individual pages.', '']
  for (const file of files) {
    const full = path.join(DOCS, file)
    if (!fs.existsSync(full)) continue
    chunks.push('<div class="page-break"></div>')
    chunks.push('')
    chunks.push(fs.readFileSync(full, 'utf8').trim())
    chunks.push('')
  }
  return chunks.join('\n')
}

function main() {
  ensureDir(DOCS)
  ensureDir(FILLS)

  const positionFiles = []
  for (const position of positionsData.positions) {
    const file = `0${position.number}-position-${position.shape.toLowerCase()}-shape.md`
    positionFiles.push(file)
    writeDoc(file, positionDoc(position))
  }

  const pairFiles = []
  const pairOrder = ['p1-p2', 'p2-p3', 'p3-p4', 'p4-p5', 'p5-p1o']
  pairOrder.forEach((pairId, index) => {
    const pair = pairMap[pairId]
    check(pair, `Missing pair ${pairId}`)
    if (!pair) return
    const file = pairFileName(pairId)
    pairFiles.push(file)
    writeDoc(file, pairDoc(pair))
  })

  writeDoc('11-upper-octave.md', upperDoc())
  writeDoc('12-routine.md', routineDoc())

  const fillFiles = []
  const progressionOrder = [
    'pop-axis',
    'three-chord-pop',
    'three-chord-rock',
    'fifties',
    'roots-rock',
    'minor-pop',
    'blues',
  ]
  progressionOrder.forEach((progressionId, index) => {
    const progression = progressionMap[progressionId]
    check(progression, `Missing progression ${progressionId}`)
    if (!progression) return
    const file = `fills/${String(index + 1).padStart(2, '0')}-${progressionId}.md`
    fillFiles.push(file)
    writeDoc(file, fillDoc(progression))
  })

  writeDoc('README.md', readmeDoc())
  writeDoc('progress-log.md', progressLogDoc())

  const docsForPack = [
    'README.md',
    ...positionFiles,
    ...pairFiles,
    '11-upper-octave.md',
    '12-routine.md',
    ...fillFiles,
    'progress-log.md',
  ]
  writeDoc('print-pack.md', printPack(docsForPack))

  const report = {
    documents: stats.documents,
    tabs: stats.tabs,
    notes: stats.notes,
    problems: problems.length,
    warnings: warnings.length,
  }
  fs.writeFileSync(path.join(ROOT, 'build-report.json'), JSON.stringify({ ...report, problems, warnings }, null, 2))

  if (problems.length > 0) {
    console.error('Build failed with validation problems:')
    for (const problem of problems) console.error(`- ${problem}`)
    process.exit(1)
  }

  console.log(`Built ${stats.documents} documents, ${stats.tabs} tabs, ${stats.notes} notes.`)
  if (warnings.length) {
    console.log(`${warnings.length} warning(s):`)
    for (const warning of warnings) console.log(`- ${warning}`)
  }
}

main()
