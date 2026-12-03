import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EXERCISES, FAMILY_ORDER } from '../exercises/catalog'
import { FAMILY_LABELS, PATTERN_LABELS, type Family } from '../exercises/types'
import { useAppStore } from '../state/store'
import { getContent } from '../theory/content'

function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        d="M12 3.6l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.7-5 2.7.9-5.6-4-3.9 5.6-.8L12 3.6z"
        fill={filled ? '#e0a458' : 'none'}
        stroke={filled ? '#e0a458' : 'currentColor'}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Library() {
  const [family, setFamily] = useState<Family | 'all'>('all')
  const [query, setQuery] = useState('')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const favorites = useAppStore((state) => state.favorites)
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase()
    return EXERCISES.filter((exercise) => {
      if (family !== 'all' && exercise.family !== family) return false
      if (favoritesOnly && !favorites.includes(exercise.id)) return false
      if (!search) return true
      const content = getContent(exercise.contentId)
      return (
        exercise.name.toLowerCase().includes(search) ||
        exercise.description.toLowerCase().includes(search) ||
        content.name.toLowerCase().includes(search)
      )
    })
  }, [family, favoritesOnly, favorites, query])

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">
          Bass Practice
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Exercise library</h1>
        <p className="max-w-2xl text-sm text-zinc-400">
          Scales, triads, arpeggios and interval studies on the fretboard and in tab.
          Pick a key and position, then play along.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFamily('all')}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              family === 'all'
                ? 'border-brass/60 bg-brass/15 text-brass'
                : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All
          </button>
          {FAMILY_ORDER.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFamily(option)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                family === option
                  ? 'border-brass/60 bg-brass/15 text-brass'
                  : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {FAMILY_LABELS[option]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 sm:ml-auto">
          <button
            type="button"
            onClick={() => setFavoritesOnly((value) => !value)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
              favoritesOnly
                ? 'border-brass/60 bg-brass/15 text-brass'
                : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Star filled={favoritesOnly} />
            Favorites
          </button>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search exercises"
            className="w-44 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-brass/60"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((exercise) => {
          const content = getContent(exercise.contentId)
          const isFavorite = favorites.includes(exercise.id)
          return (
            <Link
              key={exercise.id}
              to={`/exercise/${exercise.id}`}
              className="group relative flex flex-col rounded-xl border border-zinc-800 bg-panel p-4 transition hover:border-brass/50 hover:bg-panel-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brass/80">
                    {FAMILY_LABELS[exercise.family]} · {content.name}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-zinc-100">
                    {exercise.name}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    toggleFavorite(exercise.id)
                  }}
                  className={`-mr-1 -mt-1 rounded-md p-1.5 transition ${
                    isFavorite ? 'text-brass' : 'text-zinc-600 hover:text-zinc-300'
                  }`}
                >
                  <Star filled={isFavorite} />
                </button>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                {exercise.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                <span className="rounded bg-zinc-800/80 px-1.5 py-0.5">
                  {PATTERN_LABELS[exercise.pattern]}
                </span>
                <span>{exercise.octaves} oct</span>
                {exercise.run && (
                  <span className="rounded bg-brass/15 px-1.5 py-0.5 text-brass">
                    Position run
                  </span>
                )}
                <span className="ml-auto text-brass/0 transition group-hover:text-brass/80">
                  Open →
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      {visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
          No exercises match those filters.
        </div>
      )}
    </div>
  )
}
