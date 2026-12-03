import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Exercise } from './pages/Exercise'
import { Library } from './pages/Library'
import { Settings } from './pages/Settings'

function NavItem({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `rounded-lg px-3 py-1.5 transition ${
          isActive
            ? 'bg-zinc-800/80 text-zinc-100'
            : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

function NotFound() {
  return (
    <div className="rounded-xl border border-zinc-800 p-10 text-center">
      <p className="text-zinc-400">Page not found.</p>
      <NavLink to="/" className="mt-3 inline-block text-sm text-brass">
        ← Back to the library
      </NavLink>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <div className="flex min-h-screen flex-col">
        <header className="no-print sticky top-0 z-20 border-b border-zinc-800/80 bg-ink/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 sm:px-6">
            <NavLink to="/" className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-brass text-sm font-black text-zinc-950">
                B
              </span>
              <span className="text-sm font-semibold tracking-[0.18em] text-zinc-100">
                BASS PRACTICE
              </span>
            </NavLink>
            <nav className="ml-auto flex items-center gap-1 text-sm">
              <NavItem to="/">Library</NavItem>
              <NavItem to="/settings">Settings</NavItem>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Routes>
            <Route path="/" element={<Library />} />
            <Route path="/exercise/:id" element={<Exercise />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="no-print border-t border-zinc-900 py-4">
          <p className="mx-auto max-w-6xl px-4 text-xs text-zinc-600 sm:px-6">
            Built for 4- and 5-string bass. Practice slowly, listen closely.
          </p>
        </footer>
      </div>
    </HashRouter>
  )
}
