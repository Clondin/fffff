import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { Product } from '../types/product'
import { STORAGE_KEYS } from '../utils/constants'
import { SAMPLE_PRODUCTS } from '../utils/sampleProducts'

interface ProductState {
  products: Product[]
  query: string
  category: string
  setQuery: (query: string) => void
  setCategory: (category: string) => void
  addProducts: (products: Product[]) => void
  upsertProduct: (product: Product) => void
  removeProduct: (productId: string) => void
  replaceProducts: (products: Product[]) => void
}

export const useProductStore = create<ProductState>()(
  persist(
    immer((set) => ({
      products: SAMPLE_PRODUCTS,
      query: '',
      category: 'all',
      setQuery: (query) =>
        set((state) => {
          state.query = query
        }),
      setCategory: (category) =>
        set((state) => {
          state.category = category
        }),
      addProducts: (products) =>
        set((state) => {
          state.products.push(...products)
        }),
      upsertProduct: (product) =>
        set((state) => {
          const index = state.products.findIndex((entry) => entry.id === product.id)
          if (index >= 0) {
            state.products[index] = product
          } else {
            state.products.push(product)
          }
        }),
      removeProduct: (productId) =>
        set((state) => {
          state.products = state.products.filter((product) => product.id !== productId)
        }),
      replaceProducts: (products) =>
        set((state) => {
          state.products = products
        }),
    })),
    {
      name: STORAGE_KEYS.products,
    },
  ),
)
