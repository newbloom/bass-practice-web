import type { MonoSynth, Synth } from 'tone'
import { midiToFreq } from '../theory/notes'

export interface PlaybackNote {
  midi: number
  beat: number
  durationBeats: number
}

export interface PlaybackOptions {
  bpm: number
  loop: boolean
  metronome: boolean
  speedTrainer: boolean
  targetBpm: number
  totalBeats: number
  cycles?: { beat: number; index: number }[]
  onCycle?: (index: number) => void
  onEnd?: () => void
}

type ToneModule = typeof import('tone')

let tone: ToneModule | null = null
let synth: MonoSynth | null = null
let click: Synth | null = null

function ensureInstruments(mod: ToneModule) {
  if (synth) return
  synth = new mod.MonoSynth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: 0.16, sustain: 0.12, release: 0.28 },
    filterEnvelope: {
      attack: 0.001,
      decay: 0.22,
      sustain: 0.08,
      release: 0.3,
      baseFrequency: 110,
      octaves: 2.6,
    },
    volume: -8,
  }).toDestination()

  click = new mod.Synth({
    oscillator: { type: 'square' },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.02 },
    volume: -22,
  }).toDestination()
}

/** Convert a beat position to Tone's bars:beats:sixteenths format. */
function transportTime(beat: number): string {
  const sixteenths = Math.max(0, Math.round(beat * 4))
  const bars = Math.floor(sixteenths / 16)
  const rem = sixteenths % 16
  const beats = Math.floor(rem / 4)
  return `${bars}:${beats}:${rem % 4}`
}

export function stopPlayback() {
  if (!tone) return
  const transport = tone.getTransport()
  transport.stop()
  transport.cancel(0)
  transport.loop = false
  transport.position = 0
}

export async function playExercise(
  notes: PlaybackNote[],
  options: PlaybackOptions,
): Promise<void> {
  // Load the audio engine on first use so it stays out of the initial bundle.
  if (!tone) tone = await import('tone')
  await tone.start()
  ensureInstruments(tone)
  stopPlayback()

  const transport = tone.getTransport()
  transport.bpm.value = options.bpm

  notes.forEach((note) => {
    transport.schedule((time) => {
      const seconds = (60 / transport.bpm.value) * note.durationBeats * 0.92
      synth?.triggerAttackRelease(midiToFreq(note.midi), seconds, time)
    }, transportTime(note.beat))
  })

  if (options.metronome) {
    let count = 0
    transport.scheduleRepeat(
      (time) => {
        const accent = count % 4 === 0
        click?.triggerAttackRelease(accent ? 'C5' : 'C4', 0.03, time)
        count++
      },
      '4n',
      0,
    )
  }

  if (options.cycles && options.onCycle) {
    const onCycle = options.onCycle
    const first = options.cycles.find((cycle) => cycle.beat === 0)
    if (first) onCycle(first.index)
    for (const cycle of options.cycles) {
      transport.schedule((time) => {
        tone?.getDraw().schedule(() => onCycle(cycle.index), time)
      }, transportTime(cycle.beat))
    }
  }

  if (options.speedTrainer) {
    transport.scheduleRepeat(
      () => {
        if (transport.bpm.value >= options.targetBpm) return
        transport.bpm.value = Math.min(options.targetBpm, transport.bpm.value + 4)
      },
      '2m',
      '2m',
    )
  }

  const loopBeats = Math.ceil(options.totalBeats / 4) * 4
  transport.loop = options.loop
  transport.loopStart = 0
  transport.loopEnd = transportTime(loopBeats)

  if (!options.loop && options.onEnd) {
    transport.schedule((time) => {
      tone?.getDraw().schedule(() => {
        stopPlayback()
        options.onEnd?.()
      }, time)
    }, transportTime(loopBeats))
  }

  transport.position = 0
  transport.start()
}
