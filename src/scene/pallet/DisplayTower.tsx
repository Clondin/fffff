import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'
import type { WallFace } from '../../types/pallet'
import { DisplayWall } from './DisplayWall'

export function DisplayTower() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const activeWall = useUIStore((state) => state.activeWall)
  const draggingProductId = useUIStore((state) => state.draggingProductId)

  const faces: WallFace[] = ['front', 'back', 'left', 'right']

  return (
    <group position={[0, palletConfig.base.height, 0]}>
      {faces.map((face) => (
        <DisplayWall key={face} face={face} active={activeWall === face} focused={Boolean(draggingProductId)} />
      ))}
    </group>
  )
}
