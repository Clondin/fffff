export type HolidayType =
  | 'christmas'
  | 'halloween'
  | 'easter'
  | 'valentines'
  | 'summer'
  | 'general'

export type DisplayMode = 'face-out' | 'spine-out' | 'top-down'

export interface Product {
  id: string
  sku: string
  name: string
  description?: string
  category: string
  holiday: HolidayType
  dimensions: {
    width: number
    height: number
    depth: number
  }
  weight?: number
  imageUrl?: string
  color?: string
  unitCost?: number
  unitPrice?: number
  unitsPerCase?: number
}
