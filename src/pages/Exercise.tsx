import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Fretboard, type FretboardBand } from '../components/Fretboard'
import { Tab, type TabBadge } from '../components/Tab'
import { TransportBar } from '../components/TransportBar'
import { getExercise } from '../exercises/catalog'
import { resolveExercise } from '../exercises/engine'
import {
  ordinalPosition,
  playablePositions,
  type PositionAnchor,
} from '../exercises/positions'
import { buildRun, runCycleBoundaries, runPlaybackNotes } from '../exercises/run'
import {
  FAMILY_LABELS,
  PATTERN_LABELS,
  type Octaves,
  type RunConfig,
} from '../exercises/types'
import { getInstrument } from '../fretboard/instrument'
import { positionWindows } from '../fretboard/place'
import { DEFAULT_RUN, DEFAULT_TEMPO, useAppStore, type LabelMode } from '../state/store'
import { ALL_KEYS } from '../theory/notes'
import { getContent } from '../theory/content'
import { buildMapForContent } from '../exercises/scaleMap'

const LABEL_OPTIONS: { value: LabelMode; label: string }[] = [
  { value: 'degree', label: 'Scale degrees' },
  { value: 'note', label: 'Note names' },
  { value: 'interval', label: 'Intervals' },
  { value: 'none', label: 'Dots only' },
]

interface Option {
  value: string | number
  label: string
}

function Stepper({
  label,
  hint,
  value,
  options,
  onChange,
  onPrev,
  onNext,
  disabled,
}: {
  label: string
  hint?: string
  value: string | number
  options: Option[]
  onChange: (value: string) => void
  onPrev: () => void
  onNext: () => void
  disabled?: boolean
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </span>
      <div className="flex items-stretch gap-1">
        <button
          type="button"
          aria-label={`Previous ${label}`}
          onClick={onPrev}
          disabled={disabled}
          className="w-9 rounded-lg border border-zinc-700 bg-zinc-900 text-sm text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100 disabled:opacity-40"
        >
          ‹
        </button>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-sm font-normal text-zinc-100 outline-none focus:border-brass/60 disabled:opacity-40"
        >
          {options.map((option) => (
            <option key={String(option.value)} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-label={`Next ${label}`}
          onClick={onNext}
          disabled={disabled}
          className="w-9 rounded-lg border border-zinc-700 bg-zinc-900 text-sm text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100 disabled:opacity-40"
        >
          ›
        </button>
      </div>
      {hint && <span className="truncate text-[10px] text-zinc-600">{hint}</span>}
    </div>
  )
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
        active
          ? 'border-brass/60 bg-brass/15 text-brass'
          : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
      }`}
    >
      {children}
    </button>
  )
}

export function Exercise() {
  const { id } = useParams()
  const def = id ? getExercise(id) : undefined
  const exerciseId = def?.id ?? ''

  const settings = useAppStore((state) => state.settings)
  const updateSettings = useAppStore((state) => state.updateSettings)
  const favorites = useAppStore((state) => state.favorites)
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)
  const tempos = useAppStore((state) => state.tempos)
  const setTempo = useAppStore((state) => state.setTempo)
  const lastKey = useAppStore((state) => state.lastKey)
  const setLastKey = useAppStore((state) => state.setLastKey)
  const lastPositionIndex = useAppStore((state) => state.lastPositionIndex)
  const setLastPositionIndex = useAppStore((state) => state.setLastPositionIndex)
  const runConfig = useAppStore((state) => state.runConfig)
  const updateRunConfig = useAppStore((state) => state.updateRunConfig)

  const instrument = getInstrument(settings.instrumentId)
  const content = def ? getContent(def.contentId) : null
  const isScale = def?.family === 'scale'

  const [octaves, setOctaves] = useState<Octaves>(def?.octaves ?? 1)
  const [runActive, setRunActive] = useState(Boolean(def?.run))
  const [activeCycle, setActiveCycle] = useState(0)
  const [metronome, setMetronome] = useState(settings.metronomeOn)
  const [playbackLoop, setPlaybackLoop] = useState(false)
  const [speedTrainer, setSpeedTrainer] = useState(false)
  const [targetBpm, setTargetBpm] = useState(120)
  const [activeSegment, setActiveSegment] = useState(0)

  useEffect(() => {
    if (!def) return
    setOctaves(def.octaves)
    setRunActive(Boolean(def.run))
    setActiveCycle(0)
    if (def.run) updateRunConfig({ ...DEFAULT_RUN, ...def.run })
  }, [def, updateRunConfig])

  useEffect(() => {
    setActiveCycle(0)
    setActiveSegment(0)
  }, [lastKey, octaves, instrument.id, runActive, runConfig.from, runConfig.to, runConfig.passes])

  const positions = useMemo<PositionAnchor[]>(() => {
    if (!def || !content || !isScale) return []
    return playablePositions(def, content, lastKey, instrument, octaves)
  }, [def, content, isScale, lastKey, instrument, octaves])

  const windows = useMemo(() => positionWindows(instrument), [instrument])
  const positionCount = isScale ? Math.max(1, positions.length) : windows.length + 2
  const positionIndex = Math.min(lastPositionIndex, positionCount - 1)
  const anchor = isScale ? positions[positionIndex] : undefined
  const noPositions = isScale && positions.length === 0

  const resolved = useMemo(() => {
    if (!def) return null
    if (isScale && anchor) {
      return resolveExercise(def, { root: lastKey, instrument, octaves, anchor })
    }
    if (isScale) {
      return resolveExercise(def, { root: lastKey, instrument, octaves })
    }
    const positionStart =
      positionIndex === 0
        ? 'auto'
        : positionIndex === windows.length + 1
          ? 'full'
          : windows[positionIndex - 1]?.start ?? 0
    return resolveExercise(def, {
      root: lastKey,
      instrument,
      octaves,
      positionStart,
    })
  }, [def, isScale, anchor, lastKey, instrument, octaves, positionIndex, windows])

  const run = useMemo(() => {
    if (!runActive || !isScale || !def || positions.length === 0) return null
    return buildRun(def, positions, lastKey, instrument, octaves, runConfig)
  }, [runActive, isScale, def, positions, lastKey, instrument, octaves, runConfig])

  const scaleMap = useMemo(() => {
    if (!isScale || !content) return undefined
    return buildMapForContent(lastKey, content, instrument)
  }, [isScale, content, lastKey, instrument])

  const activeCycleData = run?.cycles[activeCycle] ?? run?.cycles[0]
  const activePositionIndex = run
    ? Math.max(
        0,
        run.positions.findIndex(
          (position) => position.signature === activeCycleData?.anchor.signature,
        ),
      )
    : 0
  const activeAnchor = run ? activeCycleData?.anchor : anchor

  const changeKey = (direction: number) => {
    const index = ALL_KEYS.findIndex((key) => key === lastKey)
    const nextIndex = (index + direction + ALL_KEYS.length) % ALL_KEYS.length
    setLastKey(ALL_KEYS[nextIndex])
  }

  const changePosition = (direction: number) => {
    if (runActive) return
    const next = (positionIndex + direction + positionCount) % positionCount
    setLastPositionIndex(next)
  }

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const direction = event.key === 'ArrowRight' ? 1 : -1
      if (event.shiftKey) changeKey(direction)
      else changePosition(direction)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [lastKey, positionCount, positionIndex, runActive])

  if (!def || !content || !resolved) {
    return (
      <div className="rounded-xl border border-zinc-800 p-10 text-center">
        <p className="text-zinc-400">That exercise could not be found.</p>
        <Link to="/drills" className="mt-3 inline-block text-sm text-brass">
          ← Back to the library
        </Link>
      </div>
    )
  }

  const bpm = tempos[exerciseId] ?? DEFAULT_TEMPO
  const isFavorite = favorites.includes(exerciseId)

  const keyOptions: Option[] = ALL_KEYS.map((key) => ({ value: key, label: key }))

  const positionOptions: Option[] = isScale
    ? positions.length > 0
      ? positions.map((position, index) => ({
          value: index,
          label: `${index + 1}. ${position.positionLabel} · ${position.rootLabel}`,
        }))
      : [{ value: 0, label: 'No playable positions' }]
    : [
        { value: 0, label: 'Auto' },
        ...windows.map((window) => ({
          value: window.start + 1,
          label: `Frets ${window.start}–${window.end}`,
        })),
        { value: windows.length + 1, label: 'Full neck' },
      ]

  const positionHint = isScale
    ? `${positions.length} playable position${positions.length === 1 ? '' : 's'} · ←/→`
    : 'Four-fret hand positions · ←/→'

  const positionLabel = isScale
    ? anchor
      ? `${anchor.positionLabel} position · ${anchor.rootLabel}`
      : 'No playable position'
    : positionIndex === 0
      ? `Auto (frets ${resolved.windowStart}–${resolved.windowEnd})`
      : positionIndex === windows.length + 1
        ? 'Full neck'
        : `Frets ${windows[positionIndex - 1]?.start ?? 0}–${windows[positionIndex - 1]?.end ?? 0}`

  // Display data for the tab and fretboard.
  const tabEvents = run && activeCycleData ? activeCycleData.events : resolved.events
  const tabBars =
    run && activeCycleData
      ? Math.max(1, Math.ceil(activeCycleData.durationBeats / 4))
      : resolved.bars
  const tabBadges: TabBadge[] =
    run && activeCycleData
      ? [
          {
            beat: 0,
            label: `${activeCycleData.anchor.positionLabel} position`,
            active: true,
          },
        ]
      : isScale
        ? resolved.segments.map((segment) => ({
            beat: segment.startBeat,
            label: `${ordinalPosition(segment.startFret)} position`,
          }))
        : []

  const runBands: FretboardBand[] | undefined = run
    ? run.positions.map((position, index) => ({
        startFret: position.startFret,
        endFret: position.endFret,
        label: position.positionLabel,
        active: index === activePositionIndex,
      }))
    : undefined

  const staticBands: FretboardBand[] = isScale
    ? resolved.segments.map((segment, index) => ({
        startFret: segment.startFret,
        endFret: segment.endFret,
        label: ordinalPosition(segment.startFret),
        active: index === activeSegment,
      }))
    : []

  const fretboardBands = runBands ?? staticBands
  const fretboardEvents =
    run && activeCycleData
      ? run.cycles
          .filter((cycle) => cycle.pass === 0)
          .flatMap((cycle) =>
            cycle.events.map((event) => ({
              ...event,
              segmentIndex: cycle.positionIndex,
            })),
          )
      : resolved.events
  const eventFrets = resolved.events.map((event) => event.fret)
  const eventStart = eventFrets.length ? Math.min(...eventFrets) : resolved.windowStart
  const eventEnd = eventFrets.length ? Math.max(...eventFrets) : resolved.windowEnd
  const fretboardStart = isScale
    ? 0
    : run
      ? Math.min(...fretboardBands.map((band) => band.startFret))
      : Math.min(resolved.windowStart, eventStart)
  const fretboardEnd = isScale
    ? instrument.frets
    : run
      ? Math.max(...fretboardBands.map((band) => band.endFret))
      : Math.max(resolved.windowEnd, eventEnd)

  const playbackNotes =
    run && run.cycles.length > 0
      ? runPlaybackNotes(run)
      : resolved.events.map((event) => ({
          midi: event.midi,
          beat: event.beat,
          durationBeats: event.durationBeats,
        }))
  const playbackTotalBeats = run ? run.totalBeats : resolved.totalBeats
  const cycleBoundaries = run ? runCycleBoundaries(run) : undefined
  const staticSegmentBoundaries = isScale
    ? resolved.segments.map((segment, index) => ({ beat: segment.startBeat, index }))
    : undefined
  const transportBoundaries = cycleBoundaries ?? staticSegmentBoundaries
  const loopPlayback = run ? run.config.loop : playbackLoop
  const exerciseKey = run
    ? `${def.id}:run:${lastKey}:${octaves}:${run.config.from}:${run.config.to}:${run.config.passes}:${run.config.loop}:${instrument.id}`
    : `${def.id}:${lastKey}:${octaves}:${positionIndex}:${instrument.id}`

  const runPositionCount = run?.positions.length ?? positions.length
  const fromValue = Math.min(runConfig.from, Math.max(1, positions.length))
  const toValue = Math.max(fromValue, Math.min(runConfig.to, Math.max(1, positions.length)))

  return (
    <div className="space-y-5">
      <header className="no-print flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/drills"
            className="text-xs font-medium uppercase tracking-wide text-zinc-500 transition hover:text-brass"
          >
            ← Library
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{def.name}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {content.name} · {PATTERN_LABELS[def.pattern]} · {lastKey} ·{' '}
            {run ? `Position run ${run.config.from}–${run.config.to}` : positionLabel} ·{' '}
            {instrument.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(def.id)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
              isFavorite
                ? 'border-brass/60 bg-brass/15 text-brass'
                : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600'
            }`}
          >
            ★ {isFavorite ? 'Favorited' : 'Favorite'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600"
          >
            Print
          </button>
        </div>
      </header>

      <section className="no-print rounded-xl border border-zinc-800 bg-panel p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stepper
            label="Key"
            hint="Shift + ←/→"
            value={lastKey}
            options={keyOptions}
            onChange={(value) => setLastKey(value)}
            onPrev={() => changeKey(-1)}
            onNext={() => changeKey(1)}
          />

          {runActive ? (
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Position run
              </span>
              <div className="rounded-lg border border-brass/40 bg-brass/10 px-3 py-2 text-sm text-brass">
                {runPositionCount > 0
                  ? `${runPositionCount} position${runPositionCount === 1 ? '' : 's'} · ${run?.config.passes ?? runConfig.passes} passes`
                  : 'No playable positions'}
              </div>
              <span className="truncate text-[10px] text-zinc-600">
                {activeAnchor
                  ? `${activeAnchor.positionLabel} · ${activeAnchor.rootLabel}`
                  : 'Adjust the key or octaves'}
              </span>
            </div>
          ) : (
            <Stepper
              label="Position"
              hint={positionHint}
              value={positionIndex}
              options={positionOptions}
              onChange={(value) => setLastPositionIndex(Number(value))}
              onPrev={() => changePosition(-1)}
              onNext={() => changePosition(1)}
              disabled={isScale && positions.length === 0}
            />
          )}

          <Stepper
            label="Octaves"
            value={octaves}
            options={[
              { value: 1, label: '1 octave' },
              { value: 2, label: '2 octaves' },
            ]}
            onChange={(value) => setOctaves(Number(value) as Octaves)}
            onPrev={() => setOctaves(octaves === 1 ? 2 : 1)}
            onNext={() => setOctaves(octaves === 1 ? 2 : 1)}
          />

          <Stepper
            label="Labels"
            value={settings.labelMode}
            options={LABEL_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
            onChange={(value) =>
              updateSettings({ labelMode: value as LabelMode })
            }
            onPrev={() =>
              updateSettings({
                labelMode:
                  LABEL_OPTIONS[
                    (LABEL_OPTIONS.findIndex(
                      (option) => option.value === settings.labelMode,
                    ) -
                      1 +
                      LABEL_OPTIONS.length) %
                      LABEL_OPTIONS.length
                  ].value,
              })
            }
            onNext={() =>
              updateSettings({
                labelMode:
                  LABEL_OPTIONS[
                    (LABEL_OPTIONS.findIndex(
                      (option) => option.value === settings.labelMode,
                    ) +
                      1) %
                      LABEL_OPTIONS.length
                  ].value,
              })
            }
          />
        </div>
      </section>

      {noPositions ? (
        <section className="no-print rounded-xl border border-brass/30 bg-brass/5 p-5">
          <h2 className="text-sm font-semibold text-brass">No complete run here</h2>
          <p className="mt-1 text-sm text-zinc-300">
            A {octaves}-octave {content.name.toLowerCase()} run doesn't fit {lastKey} on
            the {instrument.name} ({instrument.frets} frets).
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            The top of the run would fall past the end of the neck. Try one octave,
            another key, or a different position once a run becomes available.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <ToggleButton active={false} onClick={() => setOctaves(1)}>
              Use 1 octave
            </ToggleButton>
            <ToggleButton active={false} onClick={() => changeKey(1)}>
              Next key
            </ToggleButton>
          </div>
        </section>
      ) : (
        <>
      {isScale && (
        <section className="no-print rounded-xl border border-zinc-800 bg-panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-200">Position run</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Loop through playable positions. Each position gets a few passes,
                then advances.
              </p>
            </div>
            <ToggleButton
              active={runActive}
              onClick={() => setRunActive((value) => !value)}
            >
              {runActive ? 'Exit run' : 'Start run'}
            </ToggleButton>
          </div>

          {runActive && (
            <div className="mt-4 grid gap-3 border-t border-zinc-800 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stepper
                label="From"
                value={fromValue}
                options={positions.map((position, index) => ({
                  value: index + 1,
                  label: `${index + 1}. ${position.positionLabel} · ${position.rootLabel}`,
                }))}
                onChange={(value) =>
                  updateRunConfig({ from: Number(value), to: Math.max(Number(value), toValue) })
                }
                onPrev={() =>
                  updateRunConfig({ from: Math.max(1, fromValue - 1) })
                }
                onNext={() =>
                  updateRunConfig({
                    from: Math.min(toValue, fromValue + 1),
                  })
                }
                disabled={positions.length === 0}
              />
              <Stepper
                label="To"
                value={toValue}
                options={positions.map((position, index) => ({
                  value: index + 1,
                  label: `${index + 1}. ${position.positionLabel} · ${position.rootLabel}`,
                }))}
                onChange={(value) =>
                  updateRunConfig({ to: Number(value), from: Math.min(fromValue, Number(value)) })
                }
                onPrev={() =>
                  updateRunConfig({ to: Math.max(fromValue, toValue - 1) })
                }
                onNext={() =>
                  updateRunConfig({
                    to: Math.min(positions.length, toValue + 1),
                  })
                }
                disabled={positions.length === 0}
              />
              <Stepper
                label="Passes"
                value={runConfig.passes}
                options={[1, 2, 3, 4, 6, 8].map((passes) => ({
                  value: passes,
                  label: `${passes} pass${passes === 1 ? '' : 'es'}`,
                }))}
                onChange={(value) => updateRunConfig({ passes: Number(value) })}
                onPrev={() =>
                  updateRunConfig({ passes: Math.max(1, runConfig.passes - 1) })
                }
                onNext={() =>
                  updateRunConfig({ passes: Math.min(8, runConfig.passes + 1) })
                }
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Loop
                </span>
                <ToggleButton
                  active={runConfig.loop}
                  onClick={() => updateRunConfig({ loop: !runConfig.loop })}
                >
                  {runConfig.loop ? 'Loop back to start' : 'Stop after last position'}
                </ToggleButton>
                <span className="truncate text-[10px] text-zinc-600">
                  {runPositionCount > 0
                    ? `Playing ${runPositionCount} position${runPositionCount === 1 ? '' : 's'}`
                    : 'No playable positions for this key'}
                </span>
              </div>
            </div>
          )}

          {runActive && run && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-4">
              <span className="text-xs uppercase tracking-wide text-zinc-500">
                Now
              </span>
              {run.positions.map((position, index) => (
                <span
                  key={position.signature}
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    index === activePositionIndex
                      ? 'border-brass/60 bg-brass/15 text-brass'
                      : 'border-zinc-800 bg-zinc-900/60 text-zinc-500'
                  }`}
                >
                  {position.positionLabel}
                </span>
              ))}
              <span className="ml-auto text-xs text-zinc-500">
                Position {activePositionIndex + 1} of {run.positions.length} · pass{' '}
                {(activeCycleData?.pass ?? 0) + 1}/{run.config.passes}
              </span>
            </div>
          )}
        </section>
      )}

      <div className="no-print">
        <TransportBar
          notes={playbackNotes}
          totalBeats={playbackTotalBeats}
          exerciseKey={exerciseKey}
          bpm={bpm}
          onBpmChange={(value) =>
            setTempo(def.id, Math.min(260, Math.max(40, Math.round(value) || 40)))
          }
          metronome={metronome}
          onMetronomeChange={setMetronome}
          loop={loopPlayback}
          onLoopChange={(value) =>
            run ? updateRunConfig({ loop: value }) : setPlaybackLoop(value)
          }
          speedTrainer={speedTrainer}
          onSpeedTrainerChange={setSpeedTrainer}
          targetBpm={targetBpm}
          onTargetBpmChange={setTargetBpm}
          cycleBoundaries={transportBoundaries}
          onCycle={(index) => {
            if (run) setActiveCycle(index)
            else setActiveSegment(index)
          }}
          onStopped={() => {
            setActiveCycle(0)
            setActiveSegment(0)
          }}
        />
      </div>

      <section className="print-plain rounded-xl border border-zinc-800 bg-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Fretboard
          </h2>
          <div className="no-print flex items-center gap-3 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-brass" />
              root
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-stone-300" />
              chord / scale tone
            </span>
            {isScale && (
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-stone-600" />
                scale map
              </span>
            )}
          </div>
        </div>
        <Fretboard
          instrument={instrument}
          windowStart={fretboardStart}
          windowEnd={fretboardEnd}
          events={fretboardEvents}
          labelMode={settings.labelMode}
          leftHanded={settings.leftHanded}
          showFretNumbers={settings.showFretNumbers}
          bands={fretboardBands}
          activeSegment={run ? activeCycleData?.positionIndex : isScale ? activeSegment : undefined}
          mapNotes={scaleMap}
        />
      </section>

      <section className="print-plain rounded-xl border border-zinc-800 bg-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Tab
          </h2>
          <p className="text-[11px] text-zinc-500">
            {tabEvents.length} notes · {tabBars} {tabBars === 1 ? 'bar' : 'bars'} · eighths
            {run ? ` · ${run.config.passes} passes` : ''}
          </p>
        </div>
        <Tab
          instrument={instrument}
          events={tabEvents}
          totalBeats={tabEvents.length * 0.5}
          bars={tabBars}
          badges={tabBadges}
          repeatCount={run ? run.config.passes : undefined}
        />
      </section>

      <section className="print-plain rounded-xl border border-zinc-800 bg-panel p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
          About this exercise
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">
          {def.description} Practise it slowly at first, then use the speed trainer to
          add four BPM every two bars.
          {isScale
            ? ' Fingering follows a four-fret hand position, with a dotted ring marking a fifth-fret stretch. The muted dots are the full scale map; the bright notes are the current position.'
            : ''}
          {isScale && octaves === 2
            ? ' Two-octave runs walk the nearest hand position at each shift, so the bands stay within four frets of each other.'
            : ''}
        </p>
        <p className="mt-2 text-xs text-zinc-600">
          {FAMILY_LABELS[def.family]} · {content.name} · {PATTERN_LABELS[def.pattern]} ·{' '}
          {instrument.name} ({instrument.scaleLength}, {instrument.frets} frets)
        </p>
      </section>
        </>
      )}
    </div>
  )
}
