import { Focus, Minimize2 } from 'lucide-react'
import { useMemo } from 'react'
import { useScreenshot } from '../../hooks/useScreenshot'
import { usePalletStore } from '../../stores/usePalletStore'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { useUIStore } from '../../stores/useUIStore'
import { ExportMenu } from '../toolbar/ExportMenu'
import { ModeSwitch } from '../toolbar/ModeSwitch'
import { SaveLoadMenu } from '../toolbar/SaveLoadMenu'
import { UndoRedoButtons } from '../toolbar/UndoRedoButtons'

interface TopToolbarProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  appShellRef: React.RefObject<HTMLDivElement | null>
  compact?: boolean
}

export function TopToolbar({ canvasRef, appShellRef, compact = false }: TopToolbarProps) {
  const mode = usePalletStore((state) => state.palletConfig.mode)
  const setMode = usePalletStore((state) => state.setMode)
  const viewportFocus = useUIStore((state) => state.viewportFocus)
  const toggleViewportFocus = useUIStore((state) => state.toggleViewportFocus)
  const undo = usePlacementStore((state) => state.undo)
  const redo = usePlacementStore((state) => state.redo)
  const placements = usePlacementStore((state) => state.placements)
  const screenshot = useScreenshot()

  const status = useMemo(() => `${placements.length} placements`, [placements.length])

  return (
    <div className={`panel flex flex-wrap items-center justify-between gap-3 rounded-3xl ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}>
      <div className="flex items-center gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-sky-300">Pallet Tracker</div>
          <div className={`${compact ? 'text-base' : 'text-lg'} font-semibold text-white`}>
            {compact ? 'Renderer Focus' : '3D Holiday Pallet Builder'}
          </div>
        </div>
        <ModeSwitch mode={mode} onChange={setMode} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <UndoRedoButtons onUndo={undo} onRedo={redo} />
        <SaveLoadMenu />
        <ExportMenu
          canvasRef={canvasRef}
          onExportViewport={() => screenshot.exportViewportPng(canvasRef.current, 'pallet-viewport.png')}
          onExportShell={() => screenshot.exportShellPng(appShellRef.current, 'pallet-layout.png')}
        />
        <button
          className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/60 ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-2 text-sm'} text-slate-200 transition hover:border-white/20`}
          onClick={toggleViewportFocus}
        >
          {viewportFocus ? <Minimize2 className="size-4" /> : <Focus className="size-4" />}
          {viewportFocus ? 'Exit Focus' : 'Focus View'}
        </button>
        <div className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-xs uppercase tracking-[0.28em] text-slate-300">
          {status}
        </div>
      </div>
    </div>
  )
}
