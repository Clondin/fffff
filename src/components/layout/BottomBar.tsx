import { usePalletStore } from '../../stores/usePalletStore'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { useUIStore } from '../../stores/useUIStore'

export function BottomBar() {
  const mode = usePalletStore((state) => state.palletConfig.mode)
  const layers = usePalletStore((state) => state.palletConfig.stacked.layers)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const setSelectedLayerId = useUIStore((state) => state.setSelectedLayerId)
  const setSelectedSectionId = useUIStore((state) => state.setSelectedSectionId)
  const activeWall = useUIStore((state) => state.activeWall)
  const setActiveWall = useUIStore((state) => state.setActiveWall)
  const setCameraView = useUIStore((state) => state.setCameraView)
  const placements = usePlacementStore((state) => state.placements)

  return (
    <div className="panel flex items-center justify-between rounded-3xl px-5 py-4">
      <div className="text-sm text-slate-300">
        {mode === 'display-tower'
          ? 'Tower mode uses wall grids with collision blocking and weight limits.'
          : 'Stacked mode uses 1-inch snapping inside layer sections with overlap blocking.'}
      </div>
      <div className="flex items-center gap-2">
        {mode === 'stacked' &&
          layers.map((layer) => (
            <button
              key={layer.id}
              className={`rounded-full px-4 py-2 text-sm ${selectedLayerId === layer.id ? 'bg-amber-300 text-slate-950' : 'border border-white/10 text-slate-200'}`}
              onClick={() => {
                setSelectedLayerId(layer.id)
                setSelectedSectionId(layer.sections[0]?.id)
              }}
            >
              {layer.name}
            </button>
          ))}
        {mode === 'display-tower' &&
          (['front', 'back', 'left', 'right'] as const).map((wall) => (
            <button
              key={wall}
              className={`rounded-full px-4 py-2 text-sm uppercase ${activeWall === wall ? 'bg-sky-300 text-slate-950' : 'border border-white/10 text-slate-200'}`}
              onClick={() => {
                setActiveWall(wall)
                setCameraView(wall)
              }}
            >
              {wall}
            </button>
          ))}
        <div className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-300">
          Active placements {placements.length}
        </div>
      </div>
    </div>
  )
}
