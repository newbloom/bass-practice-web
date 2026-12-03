import { Link } from 'react-router-dom'

export function NotFoundInline({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-panel p-10 text-center">
      <p className="text-zinc-400">{label} not found.</p>
      <Link to="/" className="mt-3 inline-block text-sm text-brass hover:underline">
        ← Back to today
      </Link>
    </div>
  )
}
