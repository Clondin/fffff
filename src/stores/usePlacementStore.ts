import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { PlacementDraft, PlacementValidation, PlacedItem } from '../types/placement'
import { STORAGE_KEYS } from '../utils/constants'
import { validatePlacement } from '../utils/placementMath'
import { usePalletStore } from './usePalletStore'
import { useProductStore } from './useProductStore'

interface PlacementState {
  placements: PlacedItem[]
  selectedItemId?: string
  undoStack: PlacedItem[][]
  redoStack: PlacedItem[][]
  selectItem: (itemId?: string) => void
  validateDraft: (draft: PlacementDraft) => PlacementValidation
  placeItem: (draft: PlacementDraft) => PlacementValidation
  removeSelectedItem: () => void
  rotateSelectedItem: () => void
  undo: () => void
  redo: () => void
  replacePlacements: (placements: PlacedItem[]) => void
}

function rotateClockwise(rotation: PlacedItem['rotation']) {
  const rotations: Array<0 | 90 | 180 | 270> = [0, 90, 180, 270]
  return rotations[(rotations.indexOf(rotation) + 1) % rotations.length]
}

function clonePlacements(placements: PlacedItem[]) {
  return placements.map((placement) => ({
    ...placement,
    position: { ...placement.position },
  }))
}

export const usePlacementStore = create<PlacementState>()(
  persist(
    immer((set, get) => ({
      placements: [],
      selectedItemId: undefined,
      undoStack: [],
      redoStack: [],
      selectItem: (itemId) =>
        set((state) => {
          state.selectedItemId = itemId
        }),
      validateDraft: (draft) => {
        const { palletConfig } = usePalletStore.getState()
        const { products } = useProductStore.getState()
        return validatePlacement(draft, palletConfig, products, get().placements)
      },
      placeItem: (draft) => {
        const validation = get().validateDraft(draft)
        if (!validation.valid) {
          return validation
        }

        set((state) => {
          state.undoStack.push(clonePlacements(state.placements))
          state.redoStack = []
          state.placements = [
            ...state.placements,
            draft.mode === 'display-tower'
              ? {
                  id: crypto.randomUUID(),
                  productId: draft.productId,
                  rotation: draft.rotation,
                  quantity: draft.quantity,
                  displayMode: draft.displayMode,
                  position: {
                    type: 'tower',
                    wall: draft.wall,
                    gridCol: draft.gridCol,
                    gridRow: draft.gridRow,
                    colSpan: validation.colSpan ?? 1,
                    rowSpan: validation.rowSpan ?? 1,
                  },
                }
              : {
                  id: crypto.randomUUID(),
                  productId: draft.productId,
                  rotation: draft.rotation,
                  quantity: draft.quantity,
                  displayMode: draft.displayMode,
                  position: {
                    type: 'stacked',
                    layerId: draft.layerId,
                    sectionId: draft.sectionId,
                    x: validation.snappedX ?? draft.x,
                    z: validation.snappedZ ?? draft.z,
                    width: validation.footprintWidth ?? 1,
                    depth: validation.footprintDepth ?? 1,
                  },
                },
          ]
        })

        return validation
      },
      removeSelectedItem: () =>
        set((state) => {
          if (!state.selectedItemId) {
            return
          }

          state.undoStack.push(clonePlacements(state.placements))
          state.redoStack = []
          state.placements = state.placements.filter((placement) => placement.id !== state.selectedItemId)
          state.selectedItemId = undefined
        }),
      rotateSelectedItem: () =>
        set((state) => {
          if (!state.selectedItemId) {
            return
          }

          const item = state.placements.find((placement) => placement.id === state.selectedItemId)
          if (!item) {
            return
          }

          const nextRotation = rotateClockwise(item.rotation)
          const { palletConfig } = usePalletStore.getState()
          const { products } = useProductStore.getState()
          const remainingPlacements = state.placements.filter((placement) => placement.id !== item.id)
          const draft: PlacementDraft =
            item.position.type === 'tower'
              ? {
                  productId: item.productId,
                  mode: 'display-tower',
                  wall: item.position.wall,
                  gridCol: item.position.gridCol,
                  gridRow: item.position.gridRow,
                  rotation: nextRotation,
                  quantity: item.quantity,
                  displayMode: item.displayMode,
                }
              : {
                  productId: item.productId,
                  mode: 'stacked',
                  layerId: item.position.layerId,
                  sectionId: item.position.sectionId,
                  x: item.position.x,
                  z: item.position.z,
                  rotation: nextRotation,
                  quantity: item.quantity,
                  displayMode: item.displayMode,
                }

          const validation = validatePlacement(draft, palletConfig, products, remainingPlacements)
          if (!validation.valid) {
            return
          }

          state.undoStack.push(clonePlacements(state.placements))
          state.redoStack = []
          item.rotation = nextRotation
          if (item.position.type === 'tower') {
            item.position.colSpan = validation.colSpan ?? item.position.colSpan
            item.position.rowSpan = validation.rowSpan ?? item.position.rowSpan
          } else {
            item.position.width = validation.footprintWidth ?? item.position.width
            item.position.depth = validation.footprintDepth ?? item.position.depth
            item.position.x = validation.snappedX ?? item.position.x
            item.position.z = validation.snappedZ ?? item.position.z
          }
        }),
      undo: () =>
        set((state) => {
          const previous = state.undoStack.pop()
          if (!previous) {
            return
          }

          state.redoStack.push(clonePlacements(state.placements))
          state.placements = clonePlacements(previous)
          state.selectedItemId = undefined
        }),
      redo: () =>
        set((state) => {
          const next = state.redoStack.pop()
          if (!next) {
            return
          }

          state.undoStack.push(clonePlacements(state.placements))
          state.placements = clonePlacements(next)
          state.selectedItemId = undefined
        }),
      replacePlacements: (placements) =>
        set((state) => {
          state.placements = clonePlacements(placements)
          state.selectedItemId = undefined
          state.undoStack = []
          state.redoStack = []
        }),
    })),
    {
      name: STORAGE_KEYS.placements,
      partialize: (state) => ({
        placements: state.placements,
      }),
    },
  ),
)
