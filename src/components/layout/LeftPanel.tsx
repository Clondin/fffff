import { ProductCatalog } from '../catalog/ProductCatalog'

export function LeftPanel() {
  return (
    <aside className="panel flex min-h-0 flex-col rounded-3xl p-4">
      <div className="mb-4">
        <div className="text-xs uppercase tracking-[0.3em] text-sky-300">Catalog</div>
        <h2 className="text-xl font-semibold text-white">Products</h2>
      </div>
      <ProductCatalog />
    </aside>
  )
}
