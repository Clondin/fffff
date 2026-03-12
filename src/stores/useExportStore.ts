import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { STORAGE_KEYS } from '../utils/constants'

interface ExportState {
  status?: string
  exporting: boolean
  setStatus: (status?: string) => void
  setExporting: (exporting: boolean) => void
}

export const useExportStore = create<ExportState>()(
  persist(
    immer((set) => ({
      status: undefined,
      exporting: false,
      setStatus: (status) =>
        set((state) => {
          state.status = status
        }),
      setExporting: (exporting) =>
        set((state) => {
          state.exporting = exporting
        }),
    })),
    {
      name: STORAGE_KEYS.export,
      partialize: (state) => ({
        status: state.status,
      }),
    },
  ),
)
