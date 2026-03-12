import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Suspense, useRef, type RefObject } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { usePalletStore } from '../stores/usePalletStore'
import { usePlacementStore } from '../stores/usePlacementStore'
import { useUIStore } from '../stores/useUIStore'
import { PlacementHighlight } from './effects/PlacementHighlight'
import { SelectionGlow } from './effects/SelectionGlow'
import { GridFloor } from './GridFloor'
import { CameraController } from './interaction/CameraController'
import { CollisionDetector } from './interaction/CollisionDetector'
import { PlacementController } from './interaction/PlacementController'
import { SelectionOutline } from './interaction/SelectionOutline'
import { SnapEngine } from './interaction/SnapEngine'
import { WallSelector } from './interaction/WallSelector'
import { ProductGhost } from './items/ProductGhost'
import { PlacedProduct } from './items/PlacedProduct'
import { SceneEnvironment } from './SceneEnvironment'
import { DisplayTower } from './pallet/DisplayTower'
import { PalletBase } from './pallet/PalletBase'
import { StackedPallet } from './pallet/StackedPallet'

interface SceneRootProps {
  canvasRef: RefObject<HTMLCanvasElement | null>
}

export function SceneRoot({ canvasRef }: SceneRootProps) {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const placements = usePlacementStore((state) => state.placements)
  const freezeCamera = useUIStore((state) => state.freezeCamera)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  return (
    <Canvas
      shadows
      camera={{ position: [0, 120, 0.01], fov: 18 }}
      gl={{ preserveDrawingBuffer: true }}
      onPointerMissed={() => usePlacementStore.getState().selectItem(undefined)}
      onCreated={({ gl }) => {
        canvasRef.current = gl.domElement
      }}
    >
      <color attach="background" args={['#09111f']} />
      <fog attach="fog" args={['#09111f', 100, 220]} />
      <Suspense fallback={null}>
        <SceneEnvironment />
        <GridFloor />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan
          enableRotate
          enableZoom
          minPolarAngle={0.05}
          maxPolarAngle={Math.PI - 0.05}
          onStart={() => freezeCamera()}
        />
        <CameraController controlsRef={controlsRef} />
        <PlacementController />
        <WallSelector />
        <SnapEngine />
        <CollisionDetector />
        <PalletBase />
        {palletConfig.mode === 'display-tower' ? <DisplayTower /> : <StackedPallet />}
        {placements.map((placement) => (
          <PlacedProduct key={placement.id} placement={placement} />
        ))}
        <ProductGhost />
        <PlacementHighlight />
        <SelectionGlow />
        <SelectionOutline />
      </Suspense>
    </Canvas>
  )
}
