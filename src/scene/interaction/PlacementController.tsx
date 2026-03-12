import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { useUIStore } from '../../stores/useUIStore'

export function PlacementController() {
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const ghostValidation = useUIStore((state) => state.ghostValidation)
  const { gl } = useThree()

  useEffect(() => {
    gl.domElement.style.cursor = draggingProductId
      ? ghostValidation?.valid
        ? 'crosshair'
        : 'not-allowed'
      : 'grab'
  }, [draggingProductId, ghostValidation?.valid, gl.domElement.style])

  return null
}
