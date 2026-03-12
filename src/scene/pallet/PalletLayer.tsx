import type { ThreeEvent } from '@react-three/fiber'
import { Grid } from '@react-three/drei'
import type { Mesh } from 'three'
import type { LayerConfig } from '../../types/pallet'
import { SectionDivider } from './SectionDivider'

interface PalletLayerProps {
  width: number
  depth: number
  layer: LayerConfig
  y: number
  selected: boolean
  interactive: boolean
  showGrid: boolean
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void
  onClick: (event: ThreeEvent<MouseEvent>) => void
  meshRef: (mesh: Mesh | null) => void
}

export function PalletLayer({
  width,
  depth,
  layer,
  y,
  selected,
  interactive,
  showGrid,
  onPointerMove,
  onClick,
  meshRef,
}: PalletLayerProps) {
  return (
    <group position={[0, y, 0]}>
      <mesh ref={meshRef} castShadow receiveShadow onClick={onClick} onPointerMove={interactive ? onPointerMove : undefined}>
        <boxGeometry args={[width, 0.8, depth]} />
        <meshStandardMaterial
          color={selected ? '#fbbf24' : '#1d4ed8'}
          transparent
          opacity={selected ? 0.56 : interactive ? 0.28 : 0.12}
        />
      </mesh>
      {showGrid ? (
        <Grid
          args={[Math.max(width, depth), Math.max(width, depth)]}
          position={[0, 0.45, 0]}
          cellColor="#0ea5e9"
          sectionColor="#1e293b"
          fadeDistance={40}
          fadeStrength={0}
        />
      ) : null}
      {layer.sections.map((section) => (
        <SectionDivider key={section.id} width={width} depth={depth} section={section} />
      ))}
    </group>
  )
}
