import { Ring } from '@react-three/drei'
import { usePalletStore } from '../../stores/usePalletStore'
import { usePlacementStore } from '../../stores/usePlacementStore'

export function SelectionGlow() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const selectedItemId = usePlacementStore((state) => state.selectedItemId)
  const placements = usePlacementStore((state) => state.placements)
  const selected = placements.find((entry) => entry.id === selectedItemId)

  if (!selected || selected.position.type !== 'stacked') {
    return null
  }

  const position = selected.position
  const layerIndex = palletConfig.stacked.layers.findIndex((layer) => layer.id === position.layerId)
  const yBase =
    palletConfig.base.height +
    palletConfig.stacked.layers.slice(0, Math.max(layerIndex, 0)).reduce((total, layer) => total + layer.height, 0)

  return (
    <Ring
      args={[1.2, 2.2, 32]}
      position={[
        -palletConfig.base.width / 2 + position.x + position.width / 2,
        yBase + 0.1,
        -palletConfig.base.depth / 2 + position.z + position.depth / 2,
      ]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color="#f8fafc" transparent opacity={0.28} />
    </Ring>
  )
}
