import type { PalletConfig, WallFace } from '../types/pallet'

export function getWallWidth(config: PalletConfig, wall: WallFace) {
  return wall === 'front' || wall === 'back' ? config.base.width : config.base.depth
}

export function getTotalStackHeight(config: PalletConfig) {
  return config.base.height + config.stacked.layers.reduce((total, layer) => total + layer.height, 0)
}

export function formatInches(value: number) {
  return `${Number(value.toFixed(1))}"`
}
