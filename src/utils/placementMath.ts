import { nanoid } from 'nanoid'
import type { PalletConfig, SectionConfig, WallFace } from '../types/pallet'
import type { PlacementDraft, PlacementValidation, PlacedItem } from '../types/placement'
import type { Product } from '../types/product'
import { rectsOverlap } from './collisionMath'
import { getWallCellSize, snapToGrid } from './gridMath'

function rotateFootprint(width: number, depth: number, rotation: PlacedItem['rotation']) {
  if (rotation === 90 || rotation === 270) {
    return { width: depth, depth: width }
  }

  return { width, depth }
}

export function getCellSize(config: PalletConfig, wall: WallFace) {
  return getWallCellSize(config, wall)
}

function getSectionBounds(config: PalletConfig, section: SectionConfig) {
  return {
    x: section.bounds.x * config.base.width,
    z: section.bounds.z * config.base.depth,
    width: section.bounds.width * config.base.width,
    depth: section.bounds.depth * config.base.depth,
  }
}

function sumWeight(placements: PlacedItem[], products: Product[]) {
  const byId = new Map(products.map((product) => [product.id, product]))

  return placements.reduce((total, placement) => {
    const product = byId.get(placement.productId)
    return total + (product?.weight ?? 0) * placement.quantity
  }, 0)
}

function overlapsTower(candidate: { gridCol: number; gridRow: number; colSpan: number; rowSpan: number }, placed: PlacedItem) {
  if (placed.position.type !== 'tower') {
    return false
  }

  return rectsOverlap(
    { x: candidate.gridCol, y: candidate.gridRow, width: candidate.colSpan, height: candidate.rowSpan },
    {
      x: placed.position.gridCol,
      y: placed.position.gridRow,
      width: placed.position.colSpan,
      height: placed.position.rowSpan,
    },
  )
}

function overlapsStacked(
  candidate: { x: number; z: number; width: number; depth: number },
  placed: PlacedItem,
) {
  if (placed.position.type !== 'stacked') {
    return false
  }

  return rectsOverlap(
    { x: candidate.x, y: candidate.z, width: candidate.width, height: candidate.depth },
    {
      x: placed.position.x,
      y: placed.position.z,
      width: placed.position.width,
      height: placed.position.depth,
    },
  )
}

export function validatePlacement(
  draft: PlacementDraft,
  config: PalletConfig,
  products: Product[],
  placements: PlacedItem[],
): PlacementValidation {
  const product = products.find((entry) => entry.id === draft.productId)

  if (!product) {
    return { valid: false, reasons: ['Unknown product'] }
  }

  if (sumWeight(placements, products) + (product.weight ?? 0) * draft.quantity > config.constraints.maxWeight) {
    return { valid: false, reasons: ['Pallet weight limit exceeded'] }
  }

  if (draft.mode === 'display-tower') {
    const wallConfig = config.tower.walls[draft.wall]
    if (!wallConfig.enabled) {
      return { valid: false, reasons: ['Wall is disabled'] }
    }

    const itemsOnWall = placements.filter(
      (placement) => placement.position.type === 'tower' && placement.position.wall === draft.wall,
    )

    if (itemsOnWall.length >= config.constraints.maxItemsPerSurface) {
      return { valid: false, reasons: ['Wall item capacity reached'] }
    }

    const cellSize = getCellSize(config, draft.wall)
    const colSpan = Math.max(1, Math.ceil(product.dimensions.width / cellSize.width))
    const rowSpan = Math.max(1, Math.ceil(product.dimensions.height / cellSize.height))

    if (draft.gridCol < 0 || draft.gridRow < 0) {
      return { valid: false, reasons: ['Placement must start inside the wall grid'] }
    }

    if (draft.gridCol + colSpan > wallConfig.gridColumns || draft.gridRow + rowSpan > wallConfig.gridRows) {
      return { valid: false, reasons: ['Product exceeds wall bounds'], colSpan, rowSpan }
    }

    const collides = itemsOnWall.some((placement) =>
      overlapsTower({ gridCol: draft.gridCol, gridRow: draft.gridRow, colSpan, rowSpan }, placement),
    )

    if (collides) {
      return { valid: false, reasons: ['Grid cells already occupied'], colSpan, rowSpan }
    }

    return {
      valid: true,
      reasons: [],
      colSpan,
      rowSpan,
    }
  }

  const layer = config.stacked.layers.find((entry) => entry.id === draft.layerId)
  if (!layer) {
    return { valid: false, reasons: ['Unknown layer'] }
  }

  const rotated = rotateFootprint(product.dimensions.width, product.dimensions.depth, draft.rotation)

  if (product.dimensions.height > layer.height) {
    return { valid: false, reasons: ['Product exceeds the selected layer height'] }
  }

  const totalStackedHeight = config.stacked.layers.reduce((total, currentLayer) => total + currentLayer.height, 0)
  if (totalStackedHeight > config.stacked.maxHeight) {
    return { valid: false, reasons: ['Layer stack exceeds configured pallet max height'] }
  }

  const snappedX = Math.max(0, Math.min(config.base.width - rotated.width, snapToGrid(draft.x)))
  const snappedZ = Math.max(0, Math.min(config.base.depth - rotated.depth, snapToGrid(draft.z)))

  const itemsOnLayer = placements.filter(
    (placement) => placement.position.type === 'stacked' && placement.position.layerId === draft.layerId,
  )

  if (itemsOnLayer.length >= config.constraints.maxItemsPerSurface) {
    return { valid: false, reasons: ['Layer item capacity reached'] }
  }

  const section = layer.sections.find((entry) => entry.id === draft.sectionId) ?? layer.sections[0]
  if (section) {
    const bounds = getSectionBounds(config, section)
    if (
      snappedX < bounds.x ||
      snappedZ < bounds.z ||
      snappedX + rotated.width > bounds.x + bounds.width ||
      snappedZ + rotated.depth > bounds.z + bounds.depth
    ) {
      return {
        valid: false,
        reasons: ['Product footprint exceeds section bounds'],
        snappedX,
        snappedZ,
        footprintWidth: rotated.width,
        footprintDepth: rotated.depth,
      }
    }
  }

  const collides = itemsOnLayer.some((placement) =>
    overlapsStacked({ x: snappedX, z: snappedZ, width: rotated.width, depth: rotated.depth }, placement),
  )

  if (collides) {
    return {
      valid: false,
      reasons: ['Layer footprint already occupied'],
      snappedX,
      snappedZ,
      footprintWidth: rotated.width,
      footprintDepth: rotated.depth,
    }
  }

  return {
    valid: true,
    reasons: [],
    snappedX,
    snappedZ,
    footprintWidth: rotated.width,
    footprintDepth: rotated.depth,
  }
}

export function createPlacedItem(draft: PlacementDraft, validation: PlacementValidation): PlacedItem {
  if (draft.mode === 'display-tower') {
    return {
      id: nanoid(),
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
  }

  return {
    id: nanoid(),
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
  }
}
