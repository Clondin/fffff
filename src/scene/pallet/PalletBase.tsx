import { RoundedBox } from '@react-three/drei'
import { usePalletStore } from '../../stores/usePalletStore'

export function PalletBase() {
  const base = usePalletStore((state) => state.palletConfig.base)
  const slatHeight = 1.2
  const slatWidth = base.width / 3.4

  return (
    <group position={[0, base.height / 2, 0]}>
      <mesh receiveShadow position={[0, -base.height / 2 + 0.6, 0]}>
        <boxGeometry args={[base.width, 1.2, base.depth]} />
        <meshStandardMaterial color="#5b4631" roughness={0.82} metalness={0.05} />
      </mesh>
      {[-1, 0, 1].map((index) => (
        <RoundedBox
          key={index}
          args={[slatWidth, slatHeight, base.depth - 2]}
          radius={0.25}
          smoothness={4}
          castShadow
          receiveShadow
          position={[index * slatWidth * 0.95, 0.5, 0]}
        >
          <meshStandardMaterial color="#a16207" roughness={0.7} metalness={0.05} />
        </RoundedBox>
      ))}
    </group>
  )
}
