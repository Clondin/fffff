import type { Product } from '../../types/product'
import { useUIStore } from '../../stores/useUIStore'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const startDragging = useUIStore((state) => state.startDragging)

  function beginPlacement() {
    startDragging(product.id)
  }

  return (
    <button
      className={`rounded-3xl border p-4 text-left transition ${draggingProductId === product.id ? 'border-sky-300 bg-sky-400/10' : 'border-white/10 bg-slate-950/55 hover:border-white/20'}`}
      onClick={beginPlacement}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-white">{product.name}</div>
          <div className="text-xs uppercase tracking-[0.3em] text-slate-400">{product.sku}</div>
        </div>
        <div
          className="size-12 rounded-2xl border border-white/10"
          style={{ backgroundColor: product.color ?? '#94a3b8' }}
        />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-300">
        <div>{product.category}</div>
        <div className="text-right">{product.holiday}</div>
        <div>
          {product.dimensions.width}" x {product.dimensions.height}" x {product.dimensions.depth}"
        </div>
        <div className="text-right">{product.weight ?? 0} lb</div>
      </div>
      <div className="mt-3 text-xs text-slate-500">Click to enter placement mode. Then click the wall or layer to place. Press R to rotate.</div>
    </button>
  )
}
