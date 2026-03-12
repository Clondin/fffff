import { BoxSelect, Focus, Layers3, Move3D, RotateCcwSquare, ScanSearch } from 'lucide-react'
import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'

const viewButtons = [
  { id: 'top', label: 'Top' },
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
] as const

export function ViewportToolbar() {
  const mode = usePalletStore((state) => state.palletConfig.mode)
  const layers = usePalletStore((state) => state.palletConfig.stacked.layers)
  const activeWall = useUIStore((state) => state.activeWall)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const selectedSectionId = useUIStore((state) => state.selectedSectionId)
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const cameraView = useUIStore((state) => state.cameraView)
  const cameraMode = useUIStore((state) => state.cameraMode)
  const viewportFocus = useUIStore((state) => state.viewportFocus)
  const setCameraView = useUIStore((state) => state.setCameraView)
  const setActiveWall = useUIStore((state) => state.setActiveWall)
  const setSelectedLayerId = useUIStore((state) => state.setSelectedLayerId)
  const setSelectedSectionId = useUIStore((state) => state.setSelectedSectionId)
  const toggleViewportFocus = useUIStore((state) => state.toggleViewportFocus)

  const selectedLayer = layers.find((layer) => layer.id === selectedLayerId)
  const selectedSection = selectedLayer?.sections.find((section) => section.id === selectedSectionId)

  return (
    <div className="absolute right-4 top-4 z-20 flex w-[220px] flex-col gap-2">
      <div className="rounded-[24px] border border-white/10 bg-slate-950/82 p-3 shadow-2xl backdrop-blur">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.32em] text-slate-400">
          <div className="flex items-center gap-2">
          <ScanSearch className="size-3.5" />
          Viewport
          </div>
          <button
            className="inline-flex size-8 items-center justify-center rounded-full border border-white/10 text-slate-200 transition hover:border-white/20"
            onClick={toggleViewportFocus}
            title={viewportFocus ? 'Exit focus view' : 'Focus the renderer'}
          >
            <Focus className="size-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {viewButtons.map((view) => (
            <button
              key={view.id}
              className={`rounded-2xl px-3 py-2 text-sm transition ${cameraView === view.id ? 'bg-white text-slate-950' : 'border border-white/10 text-slate-200 hover:border-white/20'}`}
              onClick={() => {
                if (view.id !== 'top') {
                  setActiveWall(view.id)
                }
                setCameraView(view.id)
              }}
            >
              {view.label}
            </button>
          ))}
        </div>
        <div className="mt-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-2 text-[11px] leading-4 text-slate-300">
          {cameraMode === 'free' ? 'Free orbit locked. Click Top or a side view to snap back.' : 'Preset camera active. Drag to orbit freely.'}
        </div>
      </div>

      {mode === 'display-tower' ? (
        <div className="rounded-[24px] border border-sky-300/18 bg-slate-950/82 p-3 shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-sky-300">
            <Move3D className="size-3.5" />
            Workplane
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['front', 'back', 'left', 'right'] as const).map((wall) => (
              <button
                key={wall}
                className={`rounded-2xl px-3 py-2 text-sm uppercase transition ${activeWall === wall ? 'bg-sky-300 text-slate-950' : 'border border-white/10 text-slate-200 hover:border-white/20'}`}
                onClick={() => setActiveWall(wall)}
              >
                {wall}
              </button>
            ))}
          </div>
          <div className="mt-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-2 text-[11px] leading-4 text-slate-300">
            <BoxSelect className="mt-0.5 size-3.5 shrink-0 text-sky-300" />
            <span className="ml-2 inline-block">
              {draggingProductId ? 'Locked to active wall.' : 'Pick a wall, then place.'}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-[24px] border border-amber-300/18 bg-slate-950/82 p-3 shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-amber-300">
            <Layers3 className="size-3.5" />
            Workplane
          </div>
          <div className="flex flex-wrap gap-2">
            {layers.map((layer) => (
              <button
                key={layer.id}
                className={`rounded-2xl px-3 py-2 text-sm transition ${selectedLayerId === layer.id ? 'bg-amber-300 text-slate-950' : 'border border-white/10 text-slate-200 hover:border-white/20'}`}
                onClick={() => {
                  setSelectedLayerId(layer.id)
                  setSelectedSectionId(layer.sections[0]?.id)
                  setCameraView('top')
                }}
              >
                {layer.name}
              </button>
            ))}
          </div>
          {selectedLayer ? (
            <div className="mt-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-2 text-[11px] leading-4 text-slate-300">
              <RotateCcwSquare className="mr-2 inline size-3.5 shrink-0 text-amber-300 align-text-top" />
              Editing {selectedLayer.name}
              {selectedSection ? ` in ${selectedSection.name}` : ''}. Only this layer accepts drops.
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
