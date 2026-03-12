import * as Tabs from '@radix-ui/react-tabs'
import { useMemo } from 'react'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import { usePalletStore } from '../../stores/usePalletStore'
import { ItemProperties } from './ItemProperties'
import { LayerSettings } from './LayerSettings'
import { PalletSettings } from './PalletSettings'
import { SectionSettings } from './SectionSettings'
import { WallSettings } from './WallSettings'

export function PropertiesPanel() {
  const mode = usePalletStore((state) => state.palletConfig.mode)
  const maxWeight = usePalletStore((state) => state.palletConfig.constraints.maxWeight)
  const placements = usePlacementStore((state) => state.placements)
  const products = useProductStore((state) => state.products)
  const showGrid = useUIStore((state) => state.showGrid)
  const setShowGrid = useUIStore((state) => state.setShowGrid)
  const showLabels = useUIStore((state) => state.showLabels)
  const setShowLabels = useUIStore((state) => state.setShowLabels)

  const surfaceWeight = useMemo(() => {
    return placements.reduce((total, placement) => {
      const product = products.find((entry) => entry.id === placement.productId)
      return total + (product?.weight ?? 0) * placement.quantity
    }, 0)
  }, [placements, products])

  return (
    <Tabs.Root defaultValue="pallet" className="flex h-full flex-col">
      <Tabs.List className="flex border-b border-white/10 p-2">
        <Tabs.Trigger value="pallet" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-white/10">
          Pallet
        </Tabs.Trigger>
        <Tabs.Trigger value="selected" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-white/10">
          Selection
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="pallet" className="flex-1 space-y-6 overflow-auto p-4">
        <PalletSettings />

        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
          <div className="mb-3 text-sm font-medium text-white">View Controls</div>
          <div className="flex gap-2">
            <button
              className={`rounded-full px-4 py-2 text-sm ${showGrid ? 'bg-sky-400 text-slate-950' : 'border border-white/10 text-slate-300'}`}
              onClick={() => setShowGrid(!showGrid)}
            >
              Grid
            </button>
            <button
              className={`rounded-full px-4 py-2 text-sm ${showLabels ? 'bg-amber-300 text-slate-950' : 'border border-white/10 text-slate-300'}`}
              onClick={() => setShowLabels(!showLabels)}
            >
              Labels
            </button>
          </div>
        </div>

        {mode === 'display-tower' ? <WallSettings /> : null}
        {mode === 'stacked' ? <LayerSettings /> : null}
        {mode === 'stacked' ? <SectionSettings /> : null}

        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
          Current payload {surfaceWeight.toFixed(1)} / {maxWeight} lb
        </div>
      </Tabs.Content>

      <Tabs.Content value="selected" className="flex-1 overflow-auto p-4">
        <ItemProperties />
      </Tabs.Content>
    </Tabs.Root>
  )
}
