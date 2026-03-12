import { Edges, RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { usePalletStore } from '../../stores/usePalletStore'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import type { PlacedItem } from '../../types/placement'
import { getCellSize } from '../../utils/placementMath'
import { ProductLabel } from './ProductLabel'

interface PlacedProductProps {
  placement: PlacedItem
}

export function PlacedProduct({ placement }: PlacedProductProps) {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const product = useProductStore((state) => state.products.find((entry) => entry.id === placement.productId))
  const selectedItemId = usePlacementStore((state) => state.selectedItemId)
  const selectItem = usePlacementStore((state) => state.selectItem)
  const showLabels = useUIStore((state) => state.showLabels)

  const transform = useMemo<{
    position: [number, number, number]
    rotation: [number, number, number]
  }>(() => {
    if (!product) {
      return { position: [0, 0, 0], rotation: [0, 0, 0] }
    }

    if (placement.position.type === 'tower') {
      const cell = getCellSize(palletConfig, placement.position.wall)
      const width = (placement.position.colSpan || 1) * cell.width
      const height = (placement.position.rowSpan || 1) * cell.height
      const wallZ = palletConfig.base.depth / 2 + palletConfig.tower.wallThickness / 2
      const wallX = palletConfig.base.width / 2 + palletConfig.tower.wallThickness / 2
      const localX =
        -((placement.position.wall === 'front' || placement.position.wall === 'back'
          ? palletConfig.base.width
          : palletConfig.base.depth) / 2) +
        placement.position.gridCol * cell.width +
        width / 2
      const localY = palletConfig.base.height + placement.position.gridRow * cell.height + height / 2

      switch (placement.position.wall) {
        case 'front':
          return { position: [localX, localY, wallZ + product.dimensions.depth / 2], rotation: [0, 0, 0] }
        case 'back':
          return { position: [-localX, localY, -wallZ - product.dimensions.depth / 2], rotation: [0, Math.PI, 0] }
        case 'left':
          return { position: [-wallX - product.dimensions.depth / 2, localY, -localX], rotation: [0, Math.PI / 2, 0] }
        case 'right':
          return { position: [wallX + product.dimensions.depth / 2, localY, localX], rotation: [0, -Math.PI / 2, 0] }
      }
    }

    const stackedPosition = placement.position
    if (stackedPosition.type === 'stacked') {
      const layerIndex = palletConfig.stacked.layers.findIndex((layer) => layer.id === stackedPosition.layerId)
      const yBase =
        palletConfig.base.height +
        palletConfig.stacked.layers
          .slice(0, Math.max(layerIndex, 0))
          .reduce((total, layer) => total + layer.height, 0)

      return {
        position: [
          -palletConfig.base.width / 2 + stackedPosition.x + stackedPosition.width / 2,
          yBase + product.dimensions.height / 2,
          -palletConfig.base.depth / 2 + stackedPosition.z + stackedPosition.depth / 2,
        ],
        rotation: [0, (placement.rotation * Math.PI) / 180, 0],
      }
    }

    return { position: [0, 0, 0], rotation: [0, 0, 0] }
  }, [palletConfig, placement, product])

  if (!product) {
    return null
  }

  const selected = selectedItemId === placement.id

  return (
    <group position={transform.position} rotation={transform.rotation}>
      <RoundedBox
        args={[product.dimensions.width, product.dimensions.height, product.dimensions.depth]}
        radius={0.35}
        smoothness={4}
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation()
          selectItem(placement.id)
        }}
      >
        <meshStandardMaterial color={selected ? '#f8fafc' : product.color ?? '#94a3b8'} roughness={0.45} metalness={0.08} />
        {selected ? <Edges color="#0f172a" scale={1.02} /> : null}
      </RoundedBox>
      {showLabels ? <ProductLabel sku={product.sku} y={product.dimensions.height / 2 + 2} /> : null}
    </group>
  )
}
