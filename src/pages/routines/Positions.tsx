import { Link } from 'react-router-dom'
import { ALL_POSITIONS, POSITION_SYSTEM, POSITIONS, UPPER_POSITIONS } from '../../routines/data'
import type { Position } from '../../routines/types'

function PositionCard({ position }: { position: Position }) {
  return (
    <Link
      to={`/positions/${position.id}`}
      className="group rounded-xl border border-zinc-800/80 bg-panel p-4 transition hover:border-brass/50 hover:bg-panel-2"
    >
      <div className="flex items-baseline justify-between">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Position {position.number}</p>
        <span className="font-mono text-xs text-zinc-600">
          {position.box[0]}–{position.box[1]}
        </span>
      </div>
      <p className="mt-1 text-lg font-semibold text-zinc-100 group-hover:text-brass">
        {position.shape} shape
      </p>
      <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{position.character}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {position.roots.map((root) => (
          <span
            key={`${root.note}-${root.string}-${root.fret}`}
            className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] text-brass"
          >
            {root.note} · {root.string}{root.fret}
          </span>
        ))}
      </div>
    </Link>
  )
}

export function Positions() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-50">Positions</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Five {POSITION_SYSTEM} shapes in C major, plus the upper-octave extensions.
          Positions are shapes, not fixed fret regions — each one overlaps its neighbours.
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Core positions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POSITIONS.map((position) => (
            <PositionCard key={position.id} position={position} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Upper octave
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {UPPER_POSITIONS.map((position) => (
            <PositionCard key={position.id} position={position} />
          ))}
        </div>
      </section>

      <p className="text-xs text-zinc-600">
        {ALL_POSITIONS.length} shapes · reference key C ·{' '}
        <Link to="/routine" className="text-brass hover:underline">
          see the ten-day rotation
        </Link>
      </p>
    </div>
  )
}
