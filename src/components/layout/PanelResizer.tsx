import { useRef } from 'react'
import { useUIStore } from '../../stores/useUIStore'

interface PanelResizerProps {
  panel: 'left' | 'right'
}

export function PanelResizer({ panel }: PanelResizerProps) {
  const setPanelWidth = useUIStore((state) => state.setPanelWidth)
  const draggingRef = useRef(false)

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      tabIndex={0}
      className="relative hidden w-2 cursor-col-resize md:block"
      onPointerDown={(event) => {
        event.preventDefault()
        draggingRef.current = true
        const startX = event.clientX
        const initialWidth =
          panel === 'left' ? useUIStore.getState().leftPanelWidth : useUIStore.getState().rightPanelWidth

        const onMove = (moveEvent: PointerEvent) => {
          if (!draggingRef.current) {
            return
          }

          const delta = moveEvent.clientX - startX
          const next = panel === 'left' ? initialWidth + delta : initialWidth - delta
          setPanelWidth(panel, next)
        }

        const onUp = () => {
          draggingRef.current = false
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
        }

        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
          return
        }

        const current =
          panel === 'left' ? useUIStore.getState().leftPanelWidth : useUIStore.getState().rightPanelWidth
        const delta = event.key === 'ArrowRight' ? 16 : -16
        const next = panel === 'left' ? current + delta : current - delta
        setPanelWidth(panel, next)
      }}
    >
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/10" />
      <div className="absolute inset-y-1/2 left-1/2 h-16 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20" />
    </div>
  )
}
