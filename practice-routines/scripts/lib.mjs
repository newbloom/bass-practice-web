const PC_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export function mod12(value) {
  return ((value % 12) + 12) % 12
}

export function parseNote(name) {
  const match = /^([A-Ga-g])(#{1,2}|b{1,2})?$/.exec(String(name).trim())
  if (!match) throw new Error(`Invalid note name: ${name}`)
  let pc = LETTER_PC[match[1].toUpperCase()]
  for (const ch of match[2] ?? '') pc += ch === '#' ? 1 : -1
  return mod12(pc)
}

export function parseMidiNote(name) {
  const match = /^([A-Ga-g])(#{1,2}|b{1,2})?(-?\d+)$/.exec(String(name).trim())
  if (!match) throw new Error(`Invalid pitch name: ${name}`)
  const pc = parseNote(`${match[1]}${match[2] ?? ''}`)
  return (Number(match[3]) + 1) * 12 + pc
}

export function pcName(pc, preferFlat = false) {
  return (preferFlat ? FLAT_NAMES : PC_NAMES)[mod12(pc)]
}

export function midiName(midi, preferFlat = false) {
  return `${pcName(mod12(midi), preferFlat)}${Math.floor(midi / 12) - 1}`
}

export function midiFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  majorPentatonic: [0, 2, 4, 7, 9],
  minorPentatonic: [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
}

export const CHORDS = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10],
  minor7: [0, 3, 7, 10],
  major7: [0, 4, 7, 11],
  halfDiminished7: [0, 3, 6, 10],
  diminished7: [0, 3, 6, 9],
}

export const INSTRUMENTS = {
  pbass: {
    id: 'pbass',
    name: 'P Bass',
    frets: 20,
    strings: [
      { name: 'E', midi: 28 },
      { name: 'A', midi: 33 },
      { name: 'D', midi: 38 },
      { name: 'G', midi: 43 },
    ],
  },
  mustang: {
    id: 'mustang',
    name: 'Mustang Bass',
    frets: 19,
    strings: [
      { name: 'E', midi: 28 },
      { name: 'A', midi: 33 },
      { name: 'D', midi: 38 },
      { name: 'G', midi: 43 },
    ],
  },
}

export function chordInfo(symbol) {
  const match = /^([A-G][#b]?)(.*)$/.exec(String(symbol).trim())
  if (!match) throw new Error(`Invalid chord symbol: ${symbol}`)
  const root = match[1]
  const quality = match[2] ?? ''
  let type = 'major'
  if (quality === '' || quality === 'maj') type = 'major'
  else if (quality === 'm') type = 'minor'
  else if (quality === 'dim') type = 'diminished'
  else if (quality === 'aug') type = 'augmented'
  else if (quality === '7') type = 'dominant7'
  else if (quality === 'm7') type = 'minor7'
  else if (quality === 'maj7') type = 'major7'
  else if (quality === 'm7b5') type = 'halfDiminished7'
  else if (quality === 'dim7') type = 'diminished7'
  else throw new Error(`Unsupported chord quality: ${symbol}`)
  return { symbol, root, quality, type, intervals: CHORDS[type] }
}

export function scalePcs(root, scaleName) {
  const intervals = SCALES[scaleName]
  if (!intervals) throw new Error(`Unknown scale: ${scaleName}`)
  const rootPc = parseNote(root)
  return intervals.map((interval) => mod12(rootPc + interval))
}

export function scalePitches(rootMidi, scaleName, lowMidi, highMidi) {
  const intervals = SCALES[scaleName]
  if (!intervals) throw new Error(`Unknown scale: ${scaleName}`)
  const pitches = []
  for (let octave = -2; octave <= 8; octave++) {
    for (const interval of intervals) {
      const midi = rootMidi + interval + octave * 12
      if (midi >= lowMidi && midi <= highMidi) pitches.push(midi)
    }
  }
  return [...new Set(pitches)].sort((a, b) => a - b)
}

export function chordPitches(rootMidi, chord) {
  return chord.intervals.map((interval) => rootMidi + interval)
}

export function chordRootMidi(symbol, minMidi = 40, maxMidi = 55) {
  const pc = parseNote(chordInfo(symbol).root)
  let midi = minMidi
  while (mod12(midi) !== pc) midi++
  if (midi > maxMidi) throw new Error(`No root for ${symbol} in range ${minMidi}-${maxMidi}`)
  return midi
}

export function candidatesFor(midi, instrument, box) {
  const found = []
  instrument.strings.forEach((string, stringIndex) => {
    const fret = midi - string.midi
    if (fret >= box[0] && fret <= box[1] && fret <= instrument.frets) {
      found.push({ midi, string: stringIndex, fret })
    }
  })
  return found
}

function scoreCandidate(candidate, previous, options) {
  const travel = Math.abs(candidate.fret - previous.fret)
  const stringJump = Math.abs(candidate.string - previous.string) * 1.6
  const highFret = candidate.fret * 0.04
  const repeated =
    candidate.string === previous.string && candidate.fret === previous.fret ? 8 : 0
  const openPenalty = options.avoidOpen && candidate.fret === 0 ? 4 : 0
  const openBonus = options.preferOpen && candidate.fret === 0 ? -3 : 0
  const preferred = options.preferredBox
  let outside = 0
  if (preferred) {
    if (candidate.fret < preferred[0]) outside = (preferred[0] - candidate.fret) * 1.5
    else if (candidate.fret > preferred[1]) outside = (candidate.fret - preferred[1]) * 1.5
  }
  return travel + stringJump + highFret + repeated + outside + openPenalty + openBonus
}

export function placePitches(pitches, box, instrument, options = {}) {
  const strict = options.strict ?? true
  const preferredBox = options.preferredBox ?? box
  const startString = options.startString ?? 0
  let previous = { string: startString, fret: options.startFret ?? preferredBox[0] }
  const notes = []
  for (const midi of pitches) {
    let candidates = candidatesFor(midi, instrument, box)
    if (candidates.length === 0 && !strict) {
      candidates = candidatesFor(midi, instrument, [0, instrument.frets])
    }
    if (candidates.length === 0) {
      if (strict) throw new Error(`Cannot place MIDI ${midi} (${midiName(midi)}) in box ${box.join('-')}`)
      candidates = [{ midi, string: 0, fret: 0 }]
    }
    const scoringOptions = {
      preferredBox,
      preferOpen: options.preferOpen,
      avoidOpen: options.avoidOpen,
    }
    candidates.sort((a, b) => {
      const scoreA = scoreCandidate(a, previous, scoringOptions)
      const scoreB = scoreCandidate(b, previous, scoringOptions)
      if (scoreA !== scoreB) return scoreA - scoreB
      return a.fret - b.fret || a.string - b.string
    })
    const chosen = candidates[0]
    notes.push({ ...chosen })
    previous = chosen
  }
  return notes
}

export function exactNotes(specs, instrument) {
  return specs.map(({ string, fret }) => {
    const stringInfo = instrument.strings[string]
    if (!stringInfo) throw new Error(`Invalid string index ${string}`)
    if (fret < 0 || fret > instrument.frets) throw new Error(`Fret ${fret} out of range`)
    return { midi: stringInfo.midi + fret, string, fret }
  })
}

export function withBeats(notes, noteValue = 0.5) {
  return notes.map((note, index) => ({ ...note, beat: index * noteValue, duration: noteValue }))
}

export function diatonicPairs(pitches, step) {
  const out = []
  for (let index = 0; index + step < pitches.length; index++) {
    out.push(pitches[index], pitches[index + step])
  }
  return out
}

export function sequencePitches(pitches, group) {
  const out = []
  const width = Math.max(...group) + 1
  for (let index = 0; index + width <= pitches.length; index++) {
    for (const offset of group) out.push(pitches[index + offset])
  }
  return out
}

export function findChordInBox(symbol, box, instrument, minRootMidi = 28, maxRootMidi = 60) {
  const chord = chordInfo(symbol)
  const candidates = []
  for (let rootMidi = minRootMidi; rootMidi <= maxRootMidi; rootMidi++) {
    if (mod12(rootMidi) !== parseNote(chord.root)) continue
    const pitches = chordPitches(rootMidi, chord)
    const placements = pitches.map((midi) => candidatesFor(midi, instrument, box))
    if (placements.every((list) => list.length > 0)) {
      const averageFret =
        placements.reduce((sum, list) => sum + list[0].fret, 0) / placements.length
      candidates.push({ rootMidi, pitches, averageFret })
    }
  }
  if (candidates.length === 0) return null
  candidates.sort((a, b) => a.averageFret - b.averageFret)
  return candidates[0]
}

export function renderTab(events, options = {}) {
  const bars = options.bars ?? Math.max(1, Math.ceil(events.length * 0.5 / 4))
  const instruments = options.instrument ?? INSTRUMENTS.pbass
  const columnsPerBar = 8
  const cellWidth = 3
  const rows = instruments.strings
    .map((string, index) => ({ name: string.name, index }))
    .reverse()
  const grid = rows.map(() => Array.from({ length: bars * columnsPerBar }, () => ''))
  for (const event of events) {
    const bar = Math.floor(event.beat / 4)
    const columnInBar = Math.round((event.beat % 4) * 2)
    if (bar < 0 || bar >= bars || columnInBar < 0 || columnInBar >= columnsPerBar) {
      throw new Error(`Event outside tab grid: beat ${event.beat}`)
    }
    const rowIndex = rows.findIndex((row) => row.index === event.string)
    if (rowIndex < 0) throw new Error(`Invalid string ${event.string}`)
    const column = bar * columnsPerBar + columnInBar
    const value = String(event.fret)
    if (grid[rowIndex][column]) throw new Error(`Two notes collide at beat ${event.beat}`)
    grid[rowIndex][column] = value
  }
  const lines = rows.map((row, rowIndex) => {
    const cells = grid[rowIndex].map((cell) => (cell ? cell.padEnd(cellWidth, '-') : '---'))
    let line = `${row.name}|`
    for (let bar = 0; bar < bars; bar++) {
      line += cells.slice(bar * columnsPerBar, (bar + 1) * columnsPerBar).join('')
      line += '|'
    }
    return line
  })
  if (options.chordLabels) {
    const labels = Array.from({ length: bars }, () => Array(2).fill(''))
    for (const label of options.chordLabels) {
      const bar = Math.floor(label.beat / 4)
      const half = label.beat % 4 < 2 ? 0 : 1
      if (labels[bar]) labels[bar][half] = label.label
    }
    const labelLine = labels
      .map((chords) => `|${chords.map((chord) => chord.padEnd(12, ' ')).join('')}`)
      .join('') + '|'
    return `${labelLine}\n${lines.join('\n')}`
  }
  return lines.join('\n')
}

export function tabBlock(events, options = {}) {
  const bars = options.bars ?? Math.max(1, Math.ceil(events.length * 0.5 / 4))
  const tab = renderTab(events, { ...options, bars })
  const note = options.caption ? `\n${options.caption}` : ''
  return `\`\`\`text\n${tab}${note}\n\`\`\``
}

export function formatBars(bars) {
  return `${bars} ${bars === 1 ? 'bar' : 'bars'}`
}

export function assert(condition, message) {
  if (!condition) throw new Error(message)
}
