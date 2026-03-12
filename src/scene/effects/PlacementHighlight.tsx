import { RoundedBox } from '@react-three/drei'
import { usePalletStore } from '../../stores/usePalletStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import { getCellSize } from '../../utils/placementMath'

export function PlacementHighlight() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const ghostDraft = useUIStore((state) => state.ghostDraft)
  const ghostValidation = useUIStore((state) => state.ghostValidation)
  const product = useProductStore((state) => state.products.find((entry) => entry.id === ghostDraft?.productId))

  if (!ghostDraft || !product) {
    return null
  }

  if (ghostDraft.mode === 'display-tower') {
    const cell = getCellSize(palletConfig, ghostDraft.wall)
    const colSpan = ghostValidation?.colSpan ?? Math.max(1, Math.ceil(product.dimensions.width / cell.width))
    const rowSpan = ghostValidation?.rowSpan ?? Math.max(1, Math.ceil(product.dimensions.height / cell.height))
    const width = colSpan * cell.width
    const height = rowSpan * cell.height
    const wallWidth =
      ghostDraft.wall === 'front' || ghostDraft.wall === 'back' ? palletConfig.base.width : palletConfig.base.depth
    const localX = -wallWidth / 2 + ghostDraft.gridCol * cell.width + width / 2
    const localY = palletConfig.base.height + ghostDraft.gridRow * cell.height + height / 2
    const frontZ = palletConfig.base.depth / 2 + palletConfig.tower.wallThickness + 0.12
    const sideX = palletConfig.base.width / 2 + palletConfig.tower.wallThickness + 0.12
    const color = ghostValidation?.valid ? '#22c55e' : '#ef4444'

    switch (ghostDraft.wall) {
      case 'front':
        return (
          <mesh position={[localX, localY, frontZ]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial color={color} transparent opacity={0.24} />
          </mesh>
        )
      case 'back':
        return (
          <mesh position={[-localX, localY, -frontZ]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial color={color} transparent opacity={0.24} />
          </mesh>
        )
      case 'left':
        return (
          <mesh position={[-sideX, localY, -localX]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial color={color} transparent opacity={0.24} />
          </mesh>
        )
      case 'right':
        return (
          <mesh position={[sideX, localY, localX]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial color={color} transparent opacity={0.24} />
          </mesh>
        )
    }
  }

  if (ghostValidation?.snappedX === undefined || ghostValidation?.snappedZ === undefined) {
    return null
  }

  const layerIndex = palletConfig.stacked.layers.findIndex((layer) => layer.id === ghostDraft.layerId)
  const yBase =
    palletConfig.base.height +
    palletConfig.stacked.layers.slice(0, Math.max(layerIndex, 0)).reduce((total, layer) => total + layer.height, 0)
  const width = ghostValidation?.footprintWidth ?? product.dimensions.width
  const depth = ghostValidation?.footprintDepth ?? product.dimensions.depth

  return (
    <RoundedBox
      args={[width, 0.3, depth]}
      radius={0.2}
      smoothness={4}
      position={[
        -palletConfig.base.width / 2 + ghostValidation.snappedX + width / 2,
        yBase + 0.15,
        -palletConfig.base.depth / 2 + ghostValidation.snappedZ + depth / 2,
      ]}
    >
      <meshBasicMaterial color={ghostValidation.valid ? '#22c55e' : '#ef4444'} transparent opacity={0.35} />
    </RoundedBox>
  )
}
