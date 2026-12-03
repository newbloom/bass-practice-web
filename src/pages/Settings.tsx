import { INSTRUMENTS } from '../fretboard/instrument'
import { useAppStore, type LabelMode } from '../state/store'

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-zinc-200">{title}</p>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition ${
          checked ? 'border-brass/60 bg-brass/30' : 'border-zinc-700 bg-zinc-800'
        }`}
      >
        <span
          className={`absolute top-0.5 rounded-full transition-all ${
            checked ? 'left-[22px] bg-brass' : 'left-0.5 bg-zinc-400'
          }`}
          style={{ height: 18, width: 18 }}
        />
      </button>
    </div>
  )
}

export function Settings() {
  const settings = useAppStore((state) => state.settings)
  const updateSettings = useAppStore((state) => state.updateSettings)
  const favorites = useAppStore((state) => state.favorites)

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">
          Setup
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-400">
          Choose your bass, handedness and how notes are labelled. Everything is
          stored on this device.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-800 bg-panel p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Instrument
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {INSTRUMENTS.map((instrument) => {
            const active = settings.instrumentId === instrument.id
            return (
              <button
                key={instrument.id}
                type="button"
                onClick={() => updateSettings({ instrumentId: instrument.id })}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-brass/60 bg-brass/10'
                    : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    active ? 'text-brass' : 'text-zinc-200'
                  }`}
                >
                  {instrument.name}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{instrument.scaleLength}</p>
                <p className="mt-2 font-mono text-xs text-zinc-400">
                  {instrument.strings.map((string) => string.name).join(' · ')}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{instrument.frets} frets</p>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-zinc-600">
          The P Bass uses the 20-fret default. The Mustang is a 30" short-scale with
          19 frets, so positions near the body shift slightly.
        </p>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-panel divide-y divide-zinc-800 px-5">
        <ToggleRow
          title="Left-handed layout"
          description="Flip the fretboard vertically. Tab is unchanged."
          checked={settings.leftHanded}
          onChange={(value) => updateSettings({ leftHanded: value })}
        />
        <ToggleRow
          title="Show fret numbers"
          description="Display fret numbers under the neck."
          checked={settings.showFretNumbers}
          onChange={(value) => updateSettings({ showFretNumbers: value })}
        />
        <ToggleRow
          title="Metronome on by default"
          description="Start with the click enabled when you open an exercise."
          checked={settings.metronomeOn}
          onChange={(value) => updateSettings({ metronomeOn: value })}
        />
      </section>

      <section className="rounded-xl border border-zinc-800 bg-panel p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Default note labels
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          {(
            [
              ['degree', 'Scale degrees'],
              ['note', 'Note names'],
              ['interval', 'Intervals'],
              ['none', 'Dots only'],
            ] as [LabelMode, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => updateSettings({ labelMode: value })}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                settings.labelMode === value
                  ? 'border-brass/60 bg-brass/15 text-brass'
                  : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <p className="text-xs text-zinc-600">
        {favorites.length} favorite{favorites.length === 1 ? '' : 's'} saved locally.
        No account needed.
      </p>
    </div>
  )
}
