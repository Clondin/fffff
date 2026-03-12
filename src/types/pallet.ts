export type PalletMode = 'display-tower' | 'stacked'
export type WallFace = 'front' | 'back' | 'left' | 'right'

export interface WallConfig {
  enabled: boolean
  gridColumns: number
  gridRows: number
  backgroundColor?: string
  backgroundImage?: string
}

export interface SectionConfig {
  id: string
  name: string
  bounds: {
    x: number
    z: number
    width: number
    depth: number
  }
  color?: string
}

export interface LayerConfig {
  id: string
  index: number
  name: string
  height: number
  sections: SectionConfig[]
}

export interface PalletConstraints {
  maxHeight: number
  maxWeight: number
  maxItemsPerSurface: number
}

export interface PalletConfig {
  id: string
  name: string
  mode: PalletMode
  base: {
    width: number
    depth: number
    height: number
    preset?: '48x40' | '48x48' | '42x42' | '48x42' | 'custom'
  }
  constraints: PalletConstraints
  tower: {
    wallHeight: number
    wallThickness: number
    walls: Record<WallFace, WallConfig>
  }
  stacked: {
    layers: LayerConfig[]
    maxHeight: number
  }
}
