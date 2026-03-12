import { nanoid } from 'nanoid'
import type { LayerConfig, PalletConfig, SectionConfig, WallFace } from '../types/pallet'

const defaultWall = {
  enabled: true,
  gridColumns: 8,
  gridRows: 6,
  backgroundColor: '#d7b48a',
}

export const PALLET_PRESETS = {
  '48x40': { width: 48, depth: 40, height: 6 },
  '48x48': { width: 48, depth: 48, height: 6 },
  '42x42': { width: 42, depth: 42, height: 6 },
  '48x42': { width: 48, depth: 42, height: 6 },
} as const

export function createFullSection(name = 'Full Layer'): SectionConfig {
  return {
    id: nanoid(),
    name,
    bounds: {
      x: 0,
      z: 0,
      width: 1,
      depth: 1,
    },
    color: '#0ea5e9',
  }
}

export function createDefaultLayer(index: number): LayerConfig {
  return {
    id: nanoid(),
    index,
    name: `Layer ${index + 1}`,
    height: 12,
    sections: [createFullSection()],
  }
}

export function createDefaultPalletConfig(): PalletConfig {
  const preset = PALLET_PRESETS['48x40']
  const walls = Object.fromEntries(
    (['front', 'back', 'left', 'right'] as WallFace[]).map((face) => [face, { ...defaultWall }]),
  ) as PalletConfig['tower']['walls']

  return {
    id: nanoid(),
    name: 'Holiday Endcap Pallet',
    mode: 'display-tower',
    base: {
      width: preset.width,
      depth: preset.depth,
      height: preset.height,
      preset: '48x40',
    },
    constraints: {
      maxHeight: 72,
      maxWeight: 2500,
      maxItemsPerSurface: 48,
    },
    tower: {
      wallHeight: 54,
      wallThickness: 1.5,
      walls,
    },
    stacked: {
      layers: [createDefaultLayer(0), createDefaultLayer(1)],
      maxHeight: 60,
    },
  }
}
