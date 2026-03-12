import type { DisplayMode } from './product'
import type { PalletMode, WallFace } from './pallet'

export interface TowerPlacement {
  type: 'tower'
  wall: WallFace
  gridCol: number
  gridRow: number
  colSpan: number
  rowSpan: number
}

export interface StackedPlacement {
  type: 'stacked'
  layerId: string
  sectionId?: string
  x: number
  z: number
  width: number
  depth: number
}

export interface PlacedItem {
  id: string
  productId: string
  position: TowerPlacement | StackedPlacement
  rotation: 0 | 90 | 180 | 270
  quantity: number
  displayMode: DisplayMode
}

export type PlacementDraft =
  | {
      productId: string
      mode: Extract<PalletMode, 'display-tower'>
      wall: WallFace
      gridCol: number
      gridRow: number
      rotation: PlacedItem['rotation']
      quantity: number
      displayMode: DisplayMode
    }
  | {
      productId: string
      mode: Extract<PalletMode, 'stacked'>
      layerId: string
      sectionId?: string
      x: number
      z: number
      rotation: PlacedItem['rotation']
      quantity: number
      displayMode: DisplayMode
    }

export interface PlacementValidation {
  valid: boolean
  reasons: string[]
  colSpan?: number
  rowSpan?: number
  snappedX?: number
  snappedZ?: number
  footprintWidth?: number
  footprintDepth?: number
}
