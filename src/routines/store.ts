import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nextTempo, todayIso } from './rotation'

export interface HistoryEntry {
  id: string
  date: string
  focus: string
  label: string
  bpm: number
  clean: boolean
}

interface RoutineState {
  startedAt: string | null
  tempo: Record<string, number>
  passes: Record<string, number>
  history: HistoryEntry[]
  startRotation: (date?: string) => void
  resetRotation: () => void
  setTempo: (focus: string, bpm: number) => void
  recordPass: (focus: string, label: string) => void
  promote: (focus: string, label: string) => number | null
  resetPasses: (focus: string) => void
  clearHistory: () => void
  replaceState: (state: Partial<RoutineState>) => void
}

const DEFAULT_TEMPO = 80

export const useRoutineStore = create<RoutineState>()(
  persist(
    (set, get) => ({
      startedAt: null,
      tempo: {},
      passes: {},
      history: [],
      startRotation: (date) => set({ startedAt: date ?? todayIso() }),
      resetRotation: () => set({ startedAt: null, passes: {} }),
      setTempo: (focus, bpm) =>
        set((state) => ({ tempo: { ...state.tempo, [focus]: bpm } })),
      recordPass: (focus, label) =>
        set((state) => {
          const bpm = state.tempo[focus] ?? DEFAULT_TEMPO
          return {
            passes: { ...state.passes, [focus]: (state.passes[focus] ?? 0) + 1 },
            history: [
              {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                date: todayIso(),
                focus,
                label,
                bpm,
                clean: true,
              },
              ...state.history,
            ].slice(0, 200),
          }
        }),
      promote: (focus, label) => {
        const current = get().tempo[focus] ?? DEFAULT_TEMPO
        const next = nextTempo(current)
        if (next === null) return null
        set((state) => ({
          tempo: { ...state.tempo, [focus]: next },
          passes: { ...state.passes, [focus]: 0 },
          history: [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              date: todayIso(),
              focus,
              label: `${label} — moved up`,
              bpm: next,
              clean: true,
            },
            ...state.history,
          ].slice(0, 200),
        }))
        return next
      },
      resetPasses: (focus) =>
        set((state) => ({ passes: { ...state.passes, [focus]: 0 } })),
      clearHistory: () => set({ history: [] }),
      replaceState: (patch) =>
        set((state) => ({
          startedAt: patch.startedAt ?? state.startedAt,
          tempo: patch.tempo ?? state.tempo,
          passes: patch.passes ?? state.passes,
          history: patch.history ?? state.history,
        })),
    }),
    {
      name: 'bass-routines',
      version: 1,
    },
  ),
)

export const DEFAULT_ROUTINE_TEMPO = DEFAULT_TEMPO
