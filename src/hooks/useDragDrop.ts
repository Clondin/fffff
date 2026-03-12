import { useUIStore } from '../stores/useUIStore'

export function useDragDrop() {
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const startDragging = useUIStore((state) => state.startDragging)
  const stopDragging = useUIStore((state) => state.stopDragging)
  const rotateDrag = useUIStore((state) => state.rotateDrag)

  return {
    draggingProductId,
    startDragging,
    stopDragging,
    rotateDrag,
  }
}
