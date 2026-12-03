import { Fretboard, type FretboardBand } from '../Fretboard'
import { Tab } from '../Tab'
import type { ResolvedNote } from '../../exercises/types'
import type { MapNote } from '../../exercises/scaleMap'
import { getInstrument } from '../../fretboard/instrument'
import { useAppStore } from '../../state/store'

interface NoteBlockProps {
  events: ResolvedNote[]
  windowStart: number
  windowEnd: number
  totalBeats: number
  bars: number
  bands?: FretboardBand[]
  activeSegment?: number
  mapNotes?: MapNote[]
  caption?: string
}

export function NoteBlock({
  events,
  windowStart,
  windowEnd,
  totalBeats,
  bars,
  bands,
  activeSegment,
  mapNotes,
  caption,
}: NoteBlockProps) {
  const settings = useAppStore((state) => state.settings)
  const instrument = getInstrument(settings.instrumentId)

  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
        No notes fit this shape on the {instrument.name}.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-zinc-800/80 bg-panel p-3">
        <Fretboard
          instrument={instrument}
          windowStart={windowStart}
          windowEnd={windowEnd}
          events={events}
          labelMode={settings.labelMode}
          leftHanded={settings.leftHanded}
          showFretNumbers={settings.showFretNumbers}
          bands={bands}
          activeSegment={activeSegment}
          mapNotes={mapNotes}
        />
      </div>
      <div className="rounded-xl border border-zinc-800/80 bg-panel p-3">
        <Tab
          instrument={instrument}
          events={events}
          totalBeats={totalBeats}
          bars={bars}
        />
        {caption && <p className="mt-2 px-1 text-xs text-zinc-500">{caption}</p>}
      </div>
    </div>
  )
}
