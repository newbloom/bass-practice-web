import { Link } from 'react-router-dom'
import {
  getFill,
  getPair,
  getPosition,
  getProgression,
  focusHref,
  focusLabel,
  ROUTINES,
} from '../../routines/data'
import { rotationDay, todayEntry, upcomingEntries } from '../../routines/rotation'
import { useRoutineStore } from '../../routines/store'

function BlockList({ blocks }: { blocks: { name: string; minutes: number; detail: string }[] }) {
  return (
    <ol className="divide-y divide-zinc-800/70">
      {blocks.map((block) => (
        <li key={block.name} className="flex items-start gap-3 py-2.5">
          <span className="mt-0.5 w-9 shrink-0 rounded bg-zinc-900 px-1 py-0.5 text-center font-mono text-[11px] text-zinc-400">
            {block.minutes}m
          </span>
          <div>
            <p className="text-sm font-medium text-zinc-200">{block.name}</p>
            <p className="text-xs text-zinc-500">{block.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Today() {
  const startedAt = useRoutineStore((state) => state.startedAt)
  const startRotation = useRoutineStore((state) => state.startRotation)
  const day = rotationDay(startedAt)
  const entry = todayEntry(startedAt)
  const blocks =
    entry.type === 'position' ? ROUTINES.session.blocks : ROUTINES.session.pairBlocks
  const total = blocks.reduce((sum, block) => sum + block.minutes, 0)
  const progression = getProgression(entry.fillProgression)
  const firstFill = progression ? getFill(progression.fills[0]) : undefined
  const detail =
    entry.type === 'position' ? getPosition(entry.focus) : getPair(entry.focus)

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-panel-2 to-panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-brass">
              Day {day} of {ROUTINES.cycle.length}
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-50 sm:text-3xl">
              {focusLabel(entry)}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-zinc-400">
              {detail && 'character' in detail ? detail.character : detail?.description}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Link
              to={focusHref(entry)}
              className="rounded-lg bg-brass px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-brass-dim"
            >
              Open focus
            </Link>
            <Link
              to="/routine"
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-zinc-500"
            >
              Start session · {total} min
            </Link>
          </div>
        </div>

        {!startedAt && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-brass/30 bg-brass/10 p-3 text-sm text-brass">
            <span>Set today as day 1 to track the ten-day rotation.</span>
            <button
              type="button"
              onClick={() => startRotation()}
              className="rounded-md bg-brass px-3 py-1.5 text-xs font-semibold text-zinc-950"
            >
              Start rotation
            </button>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
              Session template
            </h2>
            <span className="text-xs text-zinc-500">{total} minutes</span>
          </div>
          <BlockList blocks={blocks} />
          <p className="mt-3 border-t border-zinc-800/70 pt-3 text-xs text-zinc-500">
            Short on time? {ROUTINES.session.shortSession}
          </p>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
              Fill of the week
            </h2>
            {progression ? (
              <>
                <p className="mt-1 text-lg font-medium text-zinc-100">{progression.name}</p>
                <p className="text-xs text-zinc-500">{progression.display} · {progression.scale}</p>
                {firstFill && (
                  <p className="mt-2 text-sm text-zinc-400">
                    Start with <span className="text-zinc-200">{firstFill.name}</span> in{' '}
                    {firstFill.key}.
                  </p>
                )}
                <Link
                  to={`/fills/${progression.id}`}
                  className="mt-3 inline-block text-sm text-brass hover:underline"
                >
                  Open progression →
                </Link>
              </>
            ) : (
              <p className="mt-2 text-sm text-zinc-500">No fill assigned.</p>
            )}
          </section>

          <section className="rounded-xl border border-zinc-800/80 bg-panel p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
              Next up
            </h2>
            <ul className="mt-2 divide-y divide-zinc-800/70 text-sm">
              {upcomingEntries(day, 3).map((next) => (
                <li key={next.day} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-zinc-400">
                    <span className="mr-2 font-mono text-xs text-zinc-600">{next.day}</span>
                    {focusLabel(next)}
                  </span>
                  <Link to={focusHref(next)} className="text-xs text-brass hover:underline">
                    View
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
