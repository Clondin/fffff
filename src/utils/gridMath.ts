import type { PalletConfig, WallFace } from '../types/pallet'
import { getWallWidth } from './dimensions'

export function getWallCellSize(config: PalletConfig, wall: WallFace) {
  return {
    width: getWallWidth(config, wall) / config.tower.walls[wall].gridColumns,
    height: config.tower.wallHeight / config.tower.walls[wall].gridRows,
  }
}

export function snapToGrid(value: number, increment = 1) {
  return Math.round(value / increment) * increment
}
