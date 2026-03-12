import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { usePalletStore } from '../../stores/usePalletStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import { getCellSize } from '../../utils/placementMath'

export function ProductGhost() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const ghostDraft = useUIStore((state) => state.ghostDraft)
  const ghostValidation = useUIStore((state) => state.ghostValidation)
  const product = useProductStore((state) =>
    state.products.find((entry) => entry.id === ghostDraft?.productId),
  )

  const transform = useMemo(() => {
    if (!ghostDraft || !product) {
      return undefined
    }

    if (ghostDraft.mode === 'display-tower') {
      const cell = getCellSize(palletConfig, ghostDraft.wall)
      const width = (ghostValidation?.colSpan ?? Math.max(1, Math.ceil(product.dimensions.width / cell.width))) * cell.width
      const height =
        (ghostValidation?.rowSpan ?? Math.max(1, Math.ceil(product.dimensions.height / cell.height))) * cell.height
      const wallWidth =
        ghostDraft.wall === 'front' || ghostDraft.wall === 'back' ? palletConfig.base.width : palletConfig.base.depth
      const localX = -wallWidth / 2 + ghostDraft.gridCol * cell.width + width / 2
      const localY = palletConfig.base.height + ghostDraft.gridRow * cell.height + height / 2
      const wallZ = palletConfig.base.depth / 2 + palletConfig.tower.wallThickness / 2
      const wallX = palletConfig.base.width / 2 + palletConfig.tower.wallThickness / 2

      switch (ghostDraft.wall) {
        case 'front':
          return { position: [localX, localY, wallZ + product.dimensions.depth / 2] as [number, number, number], rotation: [0, 0, 0] as [number, number, number] }
        case 'back':
          return { position: [-localX, localY, -wallZ - product.dimensions.depth / 2] as [number, number, number], rotation: [0, Math.PI, 0] as [number, number, number] }
        case 'left':
          return { position: [-wallX - product.dimensions.depth / 2, localY, -localX] as [number, number, number], rotation: [0, Math.PI / 2, 0] as [number, number, number] }
        case 'right':
          return { position: [wallX + product.dimensions.depth / 2, localY, localX] as [number, number, number], rotation: [0, -Math.PI / 2, 0] as [number, number, number] }
      }
    }

    const layerIndex = palletConfig.stacked.layers.findIndex((layer) => layer.id === ghostDraft.layerId)
    const yBase =
      palletConfig.base.height +
      palletConfig.stacked.layers.slice(0, Math.max(layerIndex, 0)).reduce((total, layer) => total + layer.height, 0)
    const rotatedWidth = ghostDraft.rotation === 90 || ghostDraft.rotation === 270 ? product.dimensions.depth : product.dimensions.width
    const rotatedDepth = ghostDraft.rotation === 90 || ghostDraft.rotation === 270 ? product.dimensions.width : product.dimensions.depth

    return {
      position: [
        -palletConfig.base.width / 2 +
          (ghostValidation?.snappedX ?? ghostDraft.x) +
          (ghostValidation?.footprintWidth ?? rotatedWidth) / 2,
        yBase + product.dimensions.height / 2,
        -palletConfig.base.depth / 2 +
          (ghostValidation?.snappedZ ?? ghostDraft.z) +
          (ghostValidation?.footprintDepth ?? rotatedDepth) / 2,
      ] as [number, number, number],
      rotation: [0, (ghostDraft.rotation * Math.PI) / 180, 0] as [number, number, number],
    }
  }, [ghostDraft, ghostValidation, palletConfig, product])

  if (!ghostDraft || !product || !transform) {
    return null
  }

  return (
    <group position={transform.position} rotation={transform.rotation}>
      <RoundedBox
        args={[product.dimensions.width, product.dimensions.height, product.dimensions.depth]}
        radius={0.35}
        smoothness={4}
      >
        <meshStandardMaterial
          color={ghostValidation?.valid ? '#22c55e' : '#ef4444'}
          transparent
          opacity={0.45}
        />
      </RoundedBox>
    </group>
  )
}
