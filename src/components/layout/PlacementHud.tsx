import { useMemo } from 'react'
import { usePalletStore } from '../../stores/usePalletStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'

export function PlacementHud() {
  const mode = usePalletStore((state) => state.palletConfig.mode)
  const layers = usePalletStore((state) => state.palletConfig.stacked.layers)
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const dragRotation = useUIStore((state) => state.dragRotation)
  const ghostDraft = useUIStore((state) => state.ghostDraft)
  const ghostValidation = useUIStore((state) => state.ghostValidation)
  const activeWall = useUIStore((state) => state.activeWall)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const selectedSectionId = useUIStore((state) => state.selectedSectionId)
  const setActiveWall = useUIStore((state) => state.setActiveWall)
  const setCameraView = useUIStore((state) => state.setCameraView)
  const rotateDrag = useUIStore((state) => state.rotateDrag)
  const stopDragging = useUIStore((state) => state.stopDragging)
  const product = useProductStore((state) => state.products.find((entry) => entry.id === draggingProductId))

  const targetLabel = useMemo(() => {
    if (mode === 'display-tower') {
      const wall = ghostDraft?.mode === 'display-tower' ? ghostDraft.wall : activeWall
      return `Wall ${wall.toUpperCase()}`
    }

    const layer = layers.find(
      (entry) => entry.id === (ghostDraft?.mode === 'stacked' ? ghostDraft.layerId : selectedLayerId),
    )
    const section =
      layer?.sections.find(
        (entry) => entry.id === (ghostDraft?.mode === 'stacked' ? ghostDraft.sectionId : selectedSectionId),
      ) ??
      layer?.sections[0]

    if (!layer) {
      return 'Choose a layer'
    }

    return `${layer.name}${section ? ` - ${section.name}` : ''}`
  }, [activeWall, ghostDraft, layers, mode, selectedLayerId, selectedSectionId])

  const statusCopy = useMemo(() => {
    if (!ghostDraft) {
      return mode === 'display-tower'
        ? 'Aim at a wall cell to preview fit before committing.'
        : 'Aim at a layer surface to preview the snapped footprint.'
    }

    if (ghostValidation?.valid) {
      return 'Placement valid. Click again to commit.'
    }

    return ghostValidation?.reasons[0] ?? 'Placement blocked.'
  }, [ghostDraft, ghostValidation, mode])

  if (!product) {
    return null
  }

  return (
    <div className="absolute bottom-4 left-4 z-20 flex items-end gap-4">
      <div className="max-w-md rounded-[26px] border border-sky-300/25 bg-slate-950/90 px-4 py-3 shadow-2xl backdrop-blur">
        <div className="flex flex-wrap items-start gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.32em] text-sky-300">Placement Mode</div>
            <div className="mt-1 text-lg font-semibold text-white">{product.name}</div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{product.sku}</div>
          </div>
          <div className="grid gap-1 text-sm text-slate-300">
            <div>Target: {targetLabel}</div>
            <div>Rotation: {dragRotation}°</div>
            <div className={ghostValidation?.valid ? 'text-emerald-300' : 'text-amber-200'}>{statusCopy}</div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {mode === 'display-tower' &&
            (['front', 'back', 'left', 'right'] as const).map((wall) => (
              <button
                key={wall}
                className={`rounded-full px-4 py-2 text-sm uppercase transition ${activeWall === wall ? 'bg-sky-300 text-slate-950' : 'border border-white/10 text-slate-200 hover:border-white/20'}`}
                onClick={() => {
                  setActiveWall(wall)
                  setCameraView(wall)
                }}
              >
                {wall}
              </button>
            ))}
          <button className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200" onClick={rotateDrag}>
            Rotate
          </button>
          <button className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20" onClick={stopDragging}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
