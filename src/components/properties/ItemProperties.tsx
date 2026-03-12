import { usePlacementStore } from '../../stores/usePlacementStore'
import { useProductStore } from '../../stores/useProductStore'

export function ItemProperties() {
  const selectedItemId = usePlacementStore((state) => state.selectedItemId)
  const placements = usePlacementStore((state) => state.placements)
  const removeSelectedItem = usePlacementStore((state) => state.removeSelectedItem)
  const rotateSelectedItem = usePlacementStore((state) => state.rotateSelectedItem)
  const products = useProductStore((state) => state.products)

  const selectedItem = placements.find((placement) => placement.id === selectedItemId)
  const selectedProduct = products.find((product) => product.id === selectedItem?.productId)

  if (!selectedItem || !selectedProduct) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 p-6 text-sm text-slate-400">
        Select a placed item in the 3D view to inspect it here.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
        <div className="text-lg font-semibold text-white">{selectedProduct.name}</div>
        <div className="text-xs uppercase tracking-[0.3em] text-slate-400">{selectedProduct.sku}</div>
      </div>
      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
        Rotation {selectedItem.rotation}°
      </div>
      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
        {selectedItem.position.type === 'tower'
          ? `Wall ${selectedItem.position.wall}  cell ${selectedItem.position.gridCol + 1}, ${selectedItem.position.gridRow + 1}`
          : `Layer ${selectedItem.position.layerId.slice(0, 6)}  x ${selectedItem.position.x}  z ${selectedItem.position.z}`}
      </div>
      <div className="flex gap-2">
        <button className="rounded-full bg-white/10 px-4 py-2 text-sm text-slate-100" onClick={rotateSelectedItem}>
          Rotate
        </button>
        <button className="rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200" onClick={removeSelectedItem}>
          Delete
        </button>
      </div>
    </div>
  )
}
