import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { SceneRoot } from '../../scene/SceneRoot'
import { usePalletStore } from '../../stores/usePalletStore'
import { useProjectStore } from '../../stores/useProjectStore'
import { useUIStore } from '../../stores/useUIStore'
import { BottomBar } from './BottomBar'
import { LeftPanel } from './LeftPanel'
import { PanelResizer } from './PanelResizer'
import { PlacementHud } from './PlacementHud'
import { RightPanel } from './RightPanel'
import { TopToolbar } from './TopToolbar'
import { ViewportToolbar } from './ViewportToolbar'

export function AppShell() {
  const shellRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const bootstrapProjects = useProjectStore((state) => state.bootstrap)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const selectedSectionId = useUIStore((state) => state.selectedSectionId)
  const setSelectedLayerId = useUIStore((state) => state.setSelectedLayerId)
  const setSelectedSectionId = useUIStore((state) => state.setSelectedSectionId)
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const activeWall = useUIStore((state) => state.activeWall)
  const leftPanelWidth = useUIStore((state) => state.leftPanelWidth)
  const rightPanelWidth = useUIStore((state) => state.rightPanelWidth)
  const viewportFocus = useUIStore((state) => state.viewportFocus)
  const layers = usePalletStore((state) => state.palletConfig.stacked.layers)
  const mode = usePalletStore((state) => state.palletConfig.mode)

  useKeyboardShortcuts()

  useEffect(() => {
    bootstrapProjects()
  }, [bootstrapProjects])

  useEffect(() => {
    if (!viewportFocus) {
      document.body.style.overflow = ''
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [viewportFocus])

  useEffect(() => {
    if (!selectedLayerId && layers[0]) {
      setSelectedLayerId(layers[0].id)
    }
  }, [layers, selectedLayerId, setSelectedLayerId])

  useEffect(() => {
    const activeLayer = layers.find((layer) => layer.id === selectedLayerId) ?? layers[0]
    const sectionStillExists = activeLayer?.sections.some((section) => section.id === selectedSectionId)
    if ((!selectedSectionId || !sectionStillExists) && activeLayer?.sections[0]) {
      setSelectedSectionId(activeLayer.sections[0].id)
    }
  }, [layers, selectedLayerId, selectedSectionId, setSelectedSectionId])

  const hint = useMemo(() => {
    if (!draggingProductId) {
      return mode === 'display-tower'
        ? `Wall ${activeWall.toUpperCase()} active. Click a product, then click the wall to place.`
        : 'Select a product, hover a layer for preview, then click to place.'
    }

    return mode === 'display-tower'
      ? `Placement mode active on ${activeWall.toUpperCase()}. Hover to preview, click to place, Esc to cancel.`
      : 'Placement mode active. Hover a layer for preview, click to place, Esc to cancel.'
  }, [activeWall, draggingProductId, mode])

  return (
    <div ref={shellRef} className={`flex min-h-screen flex-col gap-3 text-slate-100 ${viewportFocus ? 'p-2' : 'p-3'}`}>
      {viewportFocus ? (
        <div className="fixed inset-2 z-50">
          <div className="panel relative h-full overflow-hidden rounded-[32px]">
            <div className="absolute left-3 right-3 top-3 z-30">
              <TopToolbar appShellRef={shellRef} canvasRef={canvasRef} compact />
            </div>
            <div className="h-full">
              <SceneRoot canvasRef={canvasRef} />
            </div>
            <div className="pointer-events-none absolute left-4 top-24 rounded-full border border-sky-400/30 bg-slate-950/70 px-4 py-2 text-xs text-slate-200">
              {hint}
            </div>
            <ViewportToolbar />
            <PlacementHud />
          </div>
        </div>
      ) : (
        <>
          <TopToolbar appShellRef={shellRef} canvasRef={canvasRef} />
          <div
            className="grid min-h-[72vh] flex-1 gap-3 md:grid-cols-[var(--left-panel)_10px_minmax(0,1fr)_10px_var(--right-panel)]"
            style={
              {
                '--left-panel': `${leftPanelWidth}px`,
                '--right-panel': `${rightPanelWidth}px`,
              } as CSSProperties
            }
          >
            <LeftPanel />
            <PanelResizer panel="left" />
            <div className="panel relative overflow-hidden rounded-3xl">
              <SceneRoot canvasRef={canvasRef} />
              <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-sky-400/30 bg-slate-950/70 px-4 py-2 text-xs text-slate-200">
                {hint}
              </div>
              <ViewportToolbar />
              <PlacementHud />
            </div>
            <PanelResizer panel="right" />
            <RightPanel />
          </div>
          <BottomBar />
        </>
      )}
    </div>
  )
}
