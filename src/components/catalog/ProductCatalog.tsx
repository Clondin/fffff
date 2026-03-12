import { useMemo } from 'react'
import { useProductStore } from '../../stores/useProductStore'
import { CategoryFilter } from './CategoryFilter'
import { ImportDialog } from './ImportDialog'
import { ProductCard } from './ProductCard'
import { ProductForm } from './ProductForm'
import { ProductSearch } from './ProductSearch'

export function ProductCatalog() {
  const products = useProductStore((state) => state.products)
  const query = useProductStore((state) => state.query)
  const category = useProductStore((state) => state.category)
  const setQuery = useProductStore((state) => state.setQuery)
  const setCategory = useProductStore((state) => state.setCategory)

  const categories = useMemo(() => ['all', ...new Set(products.map((product) => product.category))], [products])
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery =
        query.length === 0 ||
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.sku.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'all' || product.category === category
      return matchesQuery && matchesCategory
    })
  }, [category, products, query])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <ProductSearch value={query} onChange={setQuery} />
      <CategoryFilter value={category} options={categories} onChange={setCategory} />
      <div className="grid grid-cols-2 gap-3">
        <ImportDialog />
        <ProductForm />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 p-6 text-sm text-slate-400">
            No products match the current filters.
          </div>
        ) : (
          filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)
        )}
      </div>
    </div>
  )
}
