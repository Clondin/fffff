import type { PalletConfig } from './pallet'
import type { PlacedItem } from './placement'
import type { HolidayType, Product } from './product'

export interface Project {
  id: string
  name: string
  description?: string
  holiday: HolidayType
  palletConfig: PalletConfig
  placements: PlacedItem[]
  products: Product[]
  metadata: {
    createdAt: string
    updatedAt: string
    createdBy?: string
    tags?: string[]
  }
  version: number
}
