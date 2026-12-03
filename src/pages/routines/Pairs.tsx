import { Link } from 'react-router-dom'
import { PAIRS, getPosition } from '../../routines/data'
import type { Pair } from '../../routines/types'

function PairCard({ pair }: { pair: Pair }) {
  const lower = getPosition(pair.lower)
  const upper = getPosition(pair.upper)
  return (
    <Link
      to={`/pairs/${pair.id}`}
      className="group rounded-xl border border-zinc-800/80 bg-panel p-4 transition hover:border-brass/50 hover:bg-panel-2"
    >
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-lg font-semibold text-zinc-100 group-hover:text-brass">{pair.name}</p>
        <span className="font-mono text-xs text-zinc-600">{pair.range.join('–')}</span>
      </div>
      <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{pair.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[11px] text-zinc-300">
          {lower?.shortName ?? pair.lower} → {upper?.shortName ?? pair.upper}
        </span>
        <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] text-brass">
          pivot {pair.pivotUp}
        </span>
      </div>
    </Link>
  )
}

export function Pairs() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-50">Adjacent pairs</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Each pair joins two overlapping shapes at a shared pivot note. Play both
          directions: up the lower shape and down the upper, then the reverse.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {PAIRS.map((pair) => (
          <PairCard key={pair.id} pair={pair} />
        ))}
      </div>
    </div>
  )
}
