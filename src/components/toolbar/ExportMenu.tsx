import { Download, FileImage, Layers3 } from 'lucide-react'
import { exportPlanogramPdf, exportProjectJson } from '../../services/exportService'
import { useExportStore } from '../../stores/useExportStore'
import { usePalletStore } from '../../stores/usePalletStore'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { useProductStore } from '../../stores/useProductStore'
import type { Project } from '../../types/project'

interface ExportMenuProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  onExportViewport: () => Promise<void>
  onExportShell: () => Promise<void>
}

function buildCurrentProject(name: string): Project {
  return {
    id: crypto.randomUUID(),
    name,
    holiday: 'general',
    palletConfig: usePalletStore.getState().palletConfig,
    placements: usePlacementStore.getState().placements,
    products: useProductStore.getState().products,
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    version: 1,
  }
}

export function ExportMenu({ canvasRef, onExportViewport, onExportShell }: ExportMenuProps) {
  const setExporting = useExportStore((state) => state.setExporting)
  const setStatus = useExportStore((state) => state.setStatus)
  const exporting = useExportStore((state) => state.exporting)
  const status = useExportStore((state) => state.status)

  async function runExport(task: () => Promise<void>, label: string) {
    setExporting(true)
    setStatus(label)
    try {
      await task()
      setStatus(`${label} complete`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : `${label} failed`)
    } finally {
      setExporting(false)
      window.setTimeout(() => setStatus(undefined), 2400)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200"
        onClick={() => runExport(onExportViewport, 'Viewport PNG export')}
      >
        <FileImage className="mr-2 inline size-4" />
        View PNG
      </button>
      <button
        className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200"
        onClick={() => runExport(onExportShell, 'Layout PNG export')}
      >
        <Layers3 className="mr-2 inline size-4" />
        Layout PNG
      </button>
      <button
        className="rounded-full border border-amber-400/30 bg-amber-300/15 px-3 py-2 text-sm text-amber-100"
        onClick={() =>
          runExport(
            () => exportPlanogramPdf(buildCurrentProject('Current Pallet'), canvasRef.current),
            'PDF planogram export',
          )
        }
      >
        <Download className="mr-2 inline size-4" />
        Export PDF
      </button>
      <button
        className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200"
        onClick={() => {
          exportProjectJson(buildCurrentProject('Current Pallet'))
          setStatus('Project JSON exported')
          window.setTimeout(() => setStatus(undefined), 2400)
        }}
      >
        Export JSON
      </button>
      <div className="min-w-[140px] text-right text-xs text-slate-400">{exporting ? status : status ?? ''}</div>
    </div>
  )
}
