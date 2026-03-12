import * as Dialog from '@radix-ui/react-dialog'
import { nanoid } from 'nanoid'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { validateProduct } from '../../services/validationService'
import { useProductStore } from '../../stores/useProductStore'
import type { Product } from '../../types/product'

const initialDraft: Omit<Product, 'id'> = {
  sku: '',
  name: '',
  category: 'General',
  holiday: 'general',
  dimensions: { width: 8, height: 8, depth: 8 },
  color: '#94a3b8',
}

export function ProductForm() {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(initialDraft)
  const [error, setError] = useState<string>()
  const upsertProduct = useProductStore((state) => state.upsertProduct)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-sm text-slate-200">
          <Plus className="mr-2 inline size-4" />
          Add Product
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="panel fixed left-1/2 top-1/2 w-[560px] max-w-[92vw] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6">
          <Dialog.Title className="text-xl font-semibold text-white">New Product</Dialog.Title>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" placeholder="SKU" value={draft.sku} onChange={(event) => setDraft((current) => ({ ...current, sku: event.target.value }))} />
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" placeholder="Name" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" placeholder="Category" value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} />
            <select className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" value={draft.holiday} onChange={(event) => setDraft((current) => ({ ...current, holiday: event.target.value as Product['holiday'] }))}>
              <option value="general">general</option>
              <option value="christmas">christmas</option>
              <option value="halloween">halloween</option>
              <option value="easter">easter</option>
              <option value="valentines">valentines</option>
              <option value="summer">summer</option>
            </select>
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" type="number" placeholder="Width" value={draft.dimensions.width} onChange={(event) => setDraft((current) => ({ ...current, dimensions: { ...current.dimensions, width: Number(event.target.value) } }))} />
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" type="number" placeholder="Height" value={draft.dimensions.height} onChange={(event) => setDraft((current) => ({ ...current, dimensions: { ...current.dimensions, height: Number(event.target.value) } }))} />
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" type="number" placeholder="Depth" value={draft.dimensions.depth} onChange={(event) => setDraft((current) => ({ ...current, dimensions: { ...current.dimensions, depth: Number(event.target.value) } }))} />
            <input className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3" type="number" placeholder="Weight" value={draft.weight ?? ''} onChange={(event) => setDraft((current) => ({ ...current, weight: Number(event.target.value) }))} />
          </div>
          {error ? <div className="mt-4 text-sm text-rose-300">{error}</div> : null}
          <div className="mt-6 flex justify-end gap-2">
            <button className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              className="rounded-full bg-sky-400 px-4 py-2 text-sm text-slate-950"
              onClick={() => {
                const validation = validateProduct(draft)
                if (!validation.valid) {
                  setError(validation.errors[0])
                  return
                }

                upsertProduct({ id: nanoid(), ...draft })
                setDraft(initialDraft)
                setError(undefined)
                setOpen(false)
              }}
            >
              Save Product
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
