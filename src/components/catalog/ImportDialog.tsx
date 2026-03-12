import * as Dialog from '@radix-ui/react-dialog'
import { Upload } from 'lucide-react'
import { useState } from 'react'
import { importProductsFromFile } from '../../services/importService'
import { useProductStore } from '../../stores/useProductStore'

export function ImportDialog() {
  const [open, setOpen] = useState(false)
  const addProducts = useProductStore((state) => state.addProducts)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="rounded-2xl border border-sky-400/30 bg-sky-500/15 px-4 py-3 text-sm text-sky-100">
          <Upload className="mr-2 inline size-4" />
          Import CSV or Excel
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="panel fixed left-1/2 top-1/2 w-[480px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6">
          <Dialog.Title className="text-xl font-semibold text-white">Import Products</Dialog.Title>
          <p className="mt-2 text-sm text-slate-400">
            Expected columns: sku, name, category, holiday, width, height, depth, weight, color.
          </p>
          <label className="mt-6 flex cursor-pointer items-center justify-center rounded-3xl border border-dashed border-white/10 p-8 text-sm text-slate-300">
            <input
              type="file"
              className="hidden"
              accept=".csv,.xlsx,.xls"
              onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) {
                  return
                }

                const imported = await importProductsFromFile(file)
                addProducts(imported)
                setOpen(false)
              }}
            />
            Choose file
          </label>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
