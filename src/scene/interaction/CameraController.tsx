import { useFrame } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'

const positions = {
  iso: new Vector3(74, 62, 84),
  front: new Vector3(0, 40, 74),
  back: new Vector3(0, 40, -74),
  left: new Vector3(-82, 40, 0),
  right: new Vector3(82, 40, 0),
  top: new Vector3(0, 120, 0.01),
} as const

interface CameraControllerProps {
  controlsRef: RefObject<OrbitControlsImpl | null>
}

export function CameraController({ controlsRef }: CameraControllerProps) {
  const cameraView = useUIStore((state) => state.cameraView)
  const cameraMode = useUIStore((state) => state.cameraMode)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const palletConfig = usePalletStore((state) => state.palletConfig)

  const targetPosition = positions[cameraView]
  const lookAtTarget = useMemo(() => {
    if (cameraView === 'top') {
      const layerIndex = palletConfig.stacked.layers.findIndex((layer) => layer.id === selectedLayerId)
      const layerHeight =
        layerIndex >= 0
          ? palletConfig.base.height +
            palletConfig.stacked.layers.slice(0, layerIndex).reduce((total, layer) => total + layer.height, 0) +
            palletConfig.stacked.layers[layerIndex].height / 2
          : palletConfig.base.height + 8

      return new Vector3(0, layerHeight, 0)
    }

    const wallMidY = palletConfig.base.height + palletConfig.tower.wallHeight / 2
    const frontBackZ = palletConfig.base.depth / 2
    const leftRightX = palletConfig.base.width / 2

    if (cameraView === 'front') {
      return new Vector3(0, wallMidY, frontBackZ)
    }

    if (cameraView === 'back') {
      return new Vector3(0, wallMidY, -frontBackZ)
    }

    if (cameraView === 'left') {
      return new Vector3(-leftRightX, wallMidY, 0)
    }

    if (cameraView === 'right') {
      return new Vector3(leftRightX, wallMidY, 0)
    }

    return new Vector3(0, 24, 0)
  }, [
    cameraView,
    palletConfig.base.depth,
    palletConfig.base.height,
    palletConfig.base.width,
    palletConfig.stacked.layers,
    palletConfig.tower.wallHeight,
    selectedLayerId,
  ])

  const targetFov = cameraView === 'top' ? 18 : 16

  useFrame(({ camera }) => {
    if (cameraMode !== 'preset') {
      return
    }

    camera.position.lerp(targetPosition, 0.08)

    if (controlsRef.current) {
      controlsRef.current.target.lerp(lookAtTarget, 0.08)
      controlsRef.current.update()
    } else {
      camera.lookAt(lookAtTarget)
    }

    if (camera instanceof PerspectiveCamera) {
      const nextFov = MathUtils.lerp(camera.fov, targetFov, 0.1)
      if (Math.abs(nextFov - camera.fov) > 0.01) {
        camera.fov = nextFov
        camera.updateProjectionMatrix()
      }
    }
  })

  return null
}
