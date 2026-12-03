import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { RunConfig } from '../exercises/types'
import { DEFAULT_INSTRUMENT_ID } from '../fretboard/instrument'

export type LabelMode = 'note' | 'degree' | 'interval' | 'none'

export interface Settings {
  instrumentId: string
  leftHanded: boolean
  labelMode: LabelMode
  metronomeOn: boolean
  showFretNumbers: boolean
}

export const DEFAULT_TEMPO = 80
export const DEFAULT_RUN: RunConfig = { from: 1, to: 5, passes: 2, loop: true }

const initialSettings: Settings = {
  instrumentId: DEFAULT_INSTRUMENT_ID,
  leftHanded: false,
  labelMode: 'degree',
  metronomeOn: true,
  showFretNumbers: true,
}

interface AppState {
  settings: Settings
  favorites: string[]
  tempos: Record<string, number>
  lastKey: string
  lastPositionIndex: number
  runConfig: RunConfig
  updateSettings: (patch: Partial<Settings>) => void
  toggleFavorite: (id: string) => void
  setTempo: (id: string, bpm: number) => void
  setLastKey: (key: string) => void
  setLastPositionIndex: (index: number) => void
  updateRunConfig: (patch: Partial<RunConfig>) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      settings: initialSettings,
      favorites: [],
      tempos: {},
      lastKey: 'C',
      lastPositionIndex: 0,
      runConfig: DEFAULT_RUN,
      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),
      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((favorite) => favorite !== id)
            : [...state.favorites, id],
        })),
      setTempo: (id, bpm) =>
        set((state) => ({ tempos: { ...state.tempos, [id]: bpm } })),
      setLastKey: (key) => set({ lastKey: key }),
      setLastPositionIndex: (index) => set({ lastPositionIndex: index }),
      updateRunConfig: (patch) =>
        set((state) => ({ runConfig: { ...state.runConfig, ...patch } })),
    }),
    {
      name: 'bass-practice',
      version: 2,
      migrate: (persistedState) => {
        const state = (persistedState ?? {}) as Partial<AppState>
        return {
          ...state,
          lastKey: state.lastKey ?? 'C',
          lastPositionIndex: state.lastPositionIndex ?? 0,
          runConfig: { ...DEFAULT_RUN, ...(state.runConfig ?? {}) },
        }
      },
    },
  ),
)
