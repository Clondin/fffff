import type { ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Mesh } from 'three'
import { usePalletStore } from '../../stores/usePalletStore'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import { getCellSize } from '../../utils/placementMath'
import type { WallFace } from '../../types/pallet'
import { WallGrid } from './WallGrid'

type SceneInteractionEvent = ThreeEvent<PointerEvent | MouseEvent>

interface DisplayWallProps {
  face: WallFace
  active: boolean
  focused: boolean
}

export function DisplayWall({ face, active, focused }: DisplayWallProps) {
  const meshRef = useRef<Mesh>(null)
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const setActiveWall = useUIStore((state) => state.setActiveWall)
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const dragRotation = useUIStore((state) => state.dragRotation)
  const setGhost = useUIStore((state) => state.setGhost)
  const placeItem = usePlacementStore((state) => state.placeItem)
  const products = useProductStore((state) => state.products)
  const showGrid = useUIStore((state) => state.showGrid)
  const wallConfig = palletConfig.tower.walls[face]

  const dimensions = useMemo(() => {
    const width = face === 'front' || face === 'back' ? palletConfig.base.width : palletConfig.base.depth
    return {
      width,
      height: palletConfig.tower.wallHeight,
    }
  }, [face, palletConfig.base.depth, palletConfig.base.width, palletConfig.tower.wallHeight])

  const positionRotation = useMemo(() => {
    const offsetX = palletConfig.base.width / 2 - palletConfig.tower.wallThickness / 2
    const offsetZ = palletConfig.base.depth / 2 - palletConfig.tower.wallThickness / 2

    switch (face) {
      case 'front':
        return { position: [0, dimensions.height / 2, offsetZ] as [number, number, number], rotation: [0, 0, 0] as [number, number, number] }
      case 'back':
        return { position: [0, dimensions.height / 2, -offsetZ] as [number, number, number], rotation: [0, Math.PI, 0] as [number, number, number] }
      case 'left':
        return { position: [-offsetX, dimensions.height / 2, 0] as [number, number, number], rotation: [0, Math.PI / 2, 0] as [number, number, number] }
      case 'right':
        return { position: [offsetX, dimensions.height / 2, 0] as [number, number, number], rotation: [0, -Math.PI / 2, 0] as [number, number, number] }
    }
  }, [dimensions.height, face, palletConfig.base.depth, palletConfig.base.width, palletConfig.tower.wallThickness])

  function buildDraft(event: SceneInteractionEvent) {
    if (!draggingProductId || !meshRef.current || !active) {
      return undefined
    }

    const product = products.find((entry) => entry.id === draggingProductId)
    if (!product) {
      return undefined
    }

    const local = meshRef.current.worldToLocal(event.point.clone())
    const cell = getCellSize(palletConfig, face)
    const gridCol = Math.floor((local.x + dimensions.width / 2) / cell.width)
    const gridRow = Math.floor((local.y + dimensions.height / 2) / cell.height)
    const draft = {
      productId: product.id,
      mode: 'display-tower' as const,
      wall: face,
      gridCol,
      gridRow,
      rotation: dragRotation,
      quantity: 1,
      displayMode: 'face-out' as const,
    }
    const validation = usePlacementStore.getState().validateDraft(draft)
    return { draft, validation }
  }

  function updateDraft(event: SceneInteractionEvent) {
    const next = buildDraft(event)
    if (!next) {
      return
    }

    setGhost(next.draft, next.validation)
  }

  function placeFromEvent(event: SceneInteractionEvent) {
    event.stopPropagation()
    if (!active) {
      setActiveWall(face)
      return
    }

    setActiveWall(face)
    const next = buildDraft(event)
    if (!next) {
      return
    }

    setGhost(next.draft, next.validation)
    if (next.validation.valid) {
      placeItem(next.draft)
    }
  }

  return (
    <group position={positionRotation.position} rotation={positionRotation.rotation}>
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onClick={(event) => placeFromEvent(event)}
        onPointerMove={(event) => updateDraft(event)}
      >
        <boxGeometry args={[dimensions.width, dimensions.height, palletConfig.tower.wallThickness]} />
        <meshStandardMaterial
          color={active ? '#f8d9b8' : wallConfig.backgroundColor ?? '#d7b48a'}
          transparent
          opacity={active ? 0.96 : focused ? 0.18 : 0.56}
          roughness={0.92}
        />
      </mesh>
      <WallGrid
        width={dimensions.width}
        height={dimensions.height}
        columns={wallConfig.gridColumns}
        rows={wallConfig.gridRows}
        visible={showGrid && active}
      />
    </group>
  )
}
