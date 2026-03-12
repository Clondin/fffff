import { useEffect, useState } from 'react'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'

export function DragProxy() {
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const dragRotation = useUIStore((state) => state.dragRotation)
  const product = useProductStore((state) =>
    state.products.find((entry) => entry.id === draggingProductId),
  )
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => setPointer({ x: event.clientX, y: event.clientY })
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  if (!product) {
    return null
  }

  return (
    <div
      className="pointer-events-none fixed z-50 rounded-2xl border border-sky-300/30 bg-slate-950/85 px-4 py-3 text-sm text-slate-100 shadow-2xl"
      style={{ left: pointer.x + 16, top: pointer.y + 16 }}
    >
      <div className="font-medium">{product.name}</div>
      <div className="text-xs uppercase tracking-[0.2em] text-sky-300">{product.sku}</div>
      <div className="mt-1 text-xs text-slate-400">rotation {dragRotation}°</div>
    </div>
  )
}
