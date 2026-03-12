import { useEffect } from 'react'
import { usePlacementStore } from '../stores/usePlacementStore'
import { useProjectStore } from '../stores/useProjectStore'
import { useUIStore } from '../stores/useUIStore'

export function useKeyboardShortcuts() {
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const stopDragging = useUIStore((state) => state.stopDragging)
  const rotateDrag = useUIStore((state) => state.rotateDrag)
  const setActiveWall = useUIStore((state) => state.setActiveWall)
  const setCameraView = useUIStore((state) => state.setCameraView)
  const setShowGrid = useUIStore((state) => state.setShowGrid)
  const setShowLabels = useUIStore((state) => state.setShowLabels)
  const showGrid = useUIStore((state) => state.showGrid)
  const showLabels = useUIStore((state) => state.showLabels)
  const toggleViewportFocus = useUIStore((state) => state.toggleViewportFocus)
  const undo = usePlacementStore((state) => state.undo)
  const redo = usePlacementStore((state) => state.redo)
  const selectItem = usePlacementStore((state) => state.selectItem)
  const removeSelectedItem = usePlacementStore((state) => state.removeSelectedItem)
  const rotateSelectedItem = usePlacementStore((state) => state.rotateSelectedItem)
  const saveCurrentProject = useProjectStore((state) => state.saveCurrentProject)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        saveCurrentProject(`Pallet ${new Date().toLocaleDateString()}`)
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault()
        undo()
      }

      if ((event.ctrlKey || event.metaKey) && (event.key.toLowerCase() === 'y' || (event.key.toLowerCase() === 'z' && event.shiftKey))) {
        event.preventDefault()
        redo()
      }

      if ((event.key === 'Delete' || event.key === 'Backspace') && draggingProductId === undefined) {
        removeSelectedItem()
      }

      if (event.key === 'Escape') {
        if (draggingProductId) {
          stopDragging()
        } else {
          selectItem(undefined)
        }
      }

      if (event.key.toLowerCase() === 'r') {
        if (draggingProductId) {
          rotateDrag()
        } else {
          rotateSelectedItem()
        }
      }

      if (event.key === '1') {
        setActiveWall('front')
        setCameraView('front')
      }
      if (event.key === '2') {
        setActiveWall('back')
        setCameraView('back')
      }
      if (event.key === '3') {
        setActiveWall('left')
        setCameraView('left')
      }
      if (event.key === '4') {
        setActiveWall('right')
        setCameraView('right')
      }
      if (event.key === '5') setCameraView('top')
      if (event.key.toLowerCase() === 'g') setShowGrid(!showGrid)
      if (event.key.toLowerCase() === 'l') setShowLabels(!showLabels)
      if (event.key.toLowerCase() === 'f' && !(event.ctrlKey || event.metaKey)) toggleViewportFocus()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [
    draggingProductId,
    redo,
    removeSelectedItem,
    rotateDrag,
    rotateSelectedItem,
    saveCurrentProject,
    selectItem,
    setActiveWall,
    setCameraView,
    setShowGrid,
    setShowLabels,
    toggleViewportFocus,
    showGrid,
    showLabels,
    stopDragging,
    undo,
  ])
}
