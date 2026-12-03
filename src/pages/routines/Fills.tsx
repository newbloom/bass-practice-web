import { Link } from 'react-router-dom'
import { PROGRESSIONS, fillsForProgression } from '../../routines/data'

export function Fills() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-50">Fill library</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Seven progressions drawn from the cover playlist. Each page has two fills with
          the authored key, target note and a tempo ladder.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {PROGRESSIONS.map((progression) => {
          const fills = fillsForProgression(progression.id)
          return (
            <Link
              key={progression.id}
              to={`/fills/${progression.id}`}
              className="group rounded-xl border border-zinc-800/80 bg-panel p-4 transition hover:border-brass/50 hover:bg-panel-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-lg font-semibold text-zinc-100 group-hover:text-brass">
                  {progression.name}
                </p>
                <span className="font-mono text-xs text-brass">{progression.display}</span>
              </div>
              <p className="mt-0.5 text-xs uppercase tracking-wide text-zinc-600">
                {progression.scale} · {progression.keys.map((key) => key.key).join(' / ')}
              </p>
              <p className="mt-2 line-clamp-2 text-xs text-zinc-500">{progression.description}</p>
              <p className="mt-3 text-[11px] text-zinc-600">
                {fills.length} fills · {fills.map((fill) => fill.name).join(' · ')}
              </p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
