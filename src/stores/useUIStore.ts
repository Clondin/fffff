import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { PlacementDraft, PlacementValidation } from '../types/placement'
import type { WallFace } from '../types/pallet'
import { STORAGE_KEYS } from '../utils/constants'

type CameraView = 'iso' | 'front' | 'back' | 'left' | 'right' | 'top'
type CameraMode = 'preset' | 'free'

interface UIState {
  activeWall: WallFace
  selectedLayerId?: string
  selectedSectionId?: string
  draggingProductId?: string
  dragRotation: 0 | 90 | 180 | 270
  ghostDraft?: PlacementDraft
  ghostValidation?: PlacementValidation
  showGrid: boolean
  showLabels: boolean
  cameraView: CameraView
  cameraMode: CameraMode
  viewportFocus: boolean
  leftPanelWidth: number
  rightPanelWidth: number
  setActiveWall: (wall: WallFace) => void
  setSelectedLayerId: (layerId?: string) => void
  setSelectedSectionId: (sectionId?: string) => void
  startDragging: (productId: string) => void
  stopDragging: () => void
  rotateDrag: () => void
  setGhost: (draft?: PlacementDraft, validation?: PlacementValidation) => void
  setShowGrid: (value: boolean) => void
  setShowLabels: (value: boolean) => void
  setCameraView: (view: CameraView) => void
  freezeCamera: () => void
  setViewportFocus: (value: boolean) => void
  toggleViewportFocus: () => void
  setPanelWidth: (panel: 'left' | 'right', value: number) => void
}

export const useUIStore = create<UIState>()(
  persist(
    immer((set) => ({
      activeWall: 'front',
      selectedLayerId: undefined,
      selectedSectionId: undefined,
      draggingProductId: undefined,
      dragRotation: 0,
      ghostDraft: undefined,
      ghostValidation: undefined,
      showGrid: true,
      showLabels: true,
      cameraView: 'top',
      cameraMode: 'preset',
      viewportFocus: false,
      leftPanelWidth: 320,
      rightPanelWidth: 340,
      setActiveWall: (wall) =>
        set((state) => {
          state.activeWall = wall
        }),
      setSelectedLayerId: (layerId) =>
        set((state) => {
          state.selectedLayerId = layerId
        }),
      setSelectedSectionId: (sectionId) =>
        set((state) => {
          state.selectedSectionId = sectionId
        }),
      startDragging: (productId) =>
        set((state) => {
          const sameProduct = state.draggingProductId === productId
          state.draggingProductId = productId
          state.ghostDraft = undefined
          state.ghostValidation = undefined
          if (!sameProduct) {
            state.dragRotation = 0
          }
        }),
      stopDragging: () =>
        set((state) => {
          state.draggingProductId = undefined
          state.ghostDraft = undefined
          state.ghostValidation = undefined
        }),
      rotateDrag: () =>
        set((state) => {
          const rotations: Array<0 | 90 | 180 | 270> = [0, 90, 180, 270]
          const index = rotations.indexOf(state.dragRotation)
          state.dragRotation = rotations[(index + 1) % rotations.length]
        }),
      setGhost: (draft, validation) =>
        set((state) => {
          state.ghostDraft = draft
          state.ghostValidation = validation
        }),
      setShowGrid: (value) =>
        set((state) => {
          state.showGrid = value
        }),
      setShowLabels: (value) =>
        set((state) => {
          state.showLabels = value
        }),
      setCameraView: (view) =>
        set((state) => {
          state.cameraView = view
          state.cameraMode = 'preset'
        }),
      freezeCamera: () =>
        set((state) => {
          state.cameraMode = 'free'
        }),
      setViewportFocus: (value) =>
        set((state) => {
          state.viewportFocus = value
        }),
      toggleViewportFocus: () =>
        set((state) => {
          state.viewportFocus = !state.viewportFocus
        }),
      setPanelWidth: (panel, value) =>
        set((state) => {
          const nextValue = Math.max(280, Math.min(460, value))
          if (panel === 'left') {
            state.leftPanelWidth = nextValue
          } else {
            state.rightPanelWidth = nextValue
          }
        }),
    })),
    {
      name: STORAGE_KEYS.ui,
      partialize: (state) => ({
        activeWall: state.activeWall,
        selectedLayerId: state.selectedLayerId,
        selectedSectionId: state.selectedSectionId,
        showGrid: state.showGrid,
        showLabels: state.showLabels,
        leftPanelWidth: state.leftPanelWidth,
        rightPanelWidth: state.rightPanelWidth,
      }),
    },
  ),
)
