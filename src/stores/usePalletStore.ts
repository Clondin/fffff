import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { nanoid } from 'nanoid'
import type { LayerConfig, PalletConfig, PalletMode, SectionConfig, WallConfig, WallFace } from '../types/pallet'
import { STORAGE_KEYS } from '../utils/constants'
import { createDefaultLayer, createDefaultPalletConfig } from '../utils/palletPresets'

interface PalletState {
  palletConfig: PalletConfig
  setMode: (mode: PalletMode) => void
  updateBase: (updates: Partial<PalletConfig['base']>) => void
  updateConstraints: (updates: Partial<PalletConfig['constraints']>) => void
  updateWall: (face: WallFace, updates: Partial<WallConfig>) => void
  updateTower: (updates: Partial<PalletConfig['tower']>) => void
  addLayer: () => void
  removeLayer: (layerId: string) => void
  updateLayer: (layerId: string, updates: Partial<LayerConfig>) => void
  addSection: (layerId: string) => void
  removeSection: (layerId: string, sectionId: string) => void
  updateSection: (layerId: string, sectionId: string, updates: Partial<SectionConfig>) => void
  replaceConfig: (config: PalletConfig) => void
}

export const usePalletStore = create<PalletState>()(
  persist(
    immer((set) => ({
      palletConfig: createDefaultPalletConfig(),
      setMode: (mode) =>
        set((state) => {
          state.palletConfig.mode = mode
        }),
      updateBase: (updates) =>
        set((state) => {
          state.palletConfig.base = { ...state.palletConfig.base, ...updates }
        }),
      updateConstraints: (updates) =>
        set((state) => {
          state.palletConfig.constraints = { ...state.palletConfig.constraints, ...updates }
        }),
      updateWall: (face, updates) =>
        set((state) => {
          state.palletConfig.tower.walls[face] = {
            ...state.palletConfig.tower.walls[face],
            ...updates,
          }
        }),
      updateTower: (updates) =>
        set((state) => {
          state.palletConfig.tower = { ...state.palletConfig.tower, ...updates }
        }),
      addLayer: () =>
        set((state) => {
          state.palletConfig.stacked.layers.push(createDefaultLayer(state.palletConfig.stacked.layers.length))
        }),
      removeLayer: (layerId) =>
        set((state) => {
          state.palletConfig.stacked.layers = state.palletConfig.stacked.layers
            .filter((layer) => layer.id !== layerId)
            .map((layer, index) => ({ ...layer, index, name: `Layer ${index + 1}` }))
        }),
      updateLayer: (layerId, updates) =>
        set((state) => {
          const layer = state.palletConfig.stacked.layers.find((entry) => entry.id === layerId)
          if (layer) {
            Object.assign(layer, updates)
          }
        }),
      addSection: (layerId) =>
        set((state) => {
          const layer = state.palletConfig.stacked.layers.find((entry) => entry.id === layerId)
          if (!layer) {
            return
          }

          layer.sections.push({
            id: nanoid(),
            name: `Section ${layer.sections.length + 1}`,
            bounds: {
              x: 0,
              z: 0,
              width: 0.5,
              depth: 0.5,
            },
            color: '#c084fc',
          })
        }),
      removeSection: (layerId, sectionId) =>
        set((state) => {
          const layer = state.palletConfig.stacked.layers.find((entry) => entry.id === layerId)
          if (layer && layer.sections.length > 1) {
            layer.sections = layer.sections.filter((entry) => entry.id !== sectionId)
          }
        }),
      updateSection: (layerId, sectionId, updates) =>
        set((state) => {
          const layer = state.palletConfig.stacked.layers.find((entry) => entry.id === layerId)
          const section = layer?.sections.find((entry) => entry.id === sectionId)
          if (section) {
            Object.assign(section, updates)
          }
        }),
      replaceConfig: (config) =>
        set((state) => {
          state.palletConfig = config
        }),
    })),
    {
      name: STORAGE_KEYS.pallet,
    },
  ),
)
