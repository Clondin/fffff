import * as Tooltip from '@radix-ui/react-tooltip'
import { RotateCcw, RotateCw } from 'lucide-react'

interface UndoRedoButtonsProps {
  onUndo: () => void
  onRedo: () => void
}

export function UndoRedoButtons({ onUndo, onRedo }: UndoRedoButtonsProps) {
  return (
    <Tooltip.Provider delayDuration={150}>
      <div className="flex items-center gap-2">
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200" onClick={onUndo}>
              <RotateCcw className="mr-2 inline size-4" />
              Undo
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content sideOffset={8} className="rounded-full bg-slate-950 px-3 py-1 text-xs text-slate-200">
              Ctrl/Cmd+Z
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200" onClick={onRedo}>
              <RotateCw className="mr-2 inline size-4" />
              Redo
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content sideOffset={8} className="rounded-full bg-slate-950 px-3 py-1 text-xs text-slate-200">
              Ctrl/Cmd+Shift+Z
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
  )
}
