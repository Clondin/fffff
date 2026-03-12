import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'

export function WallSettings() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const updateWall = usePalletStore((state) => state.updateWall)
  const activeWall = useUIStore((state) => state.activeWall)

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
      <div className="mb-3 text-sm font-medium text-white">Wall Settings</div>
      <div className="space-y-3">
        {(['front', 'back', 'left', 'right'] as const).map((wall) => (
          <div key={wall} className="grid grid-cols-[1fr_72px_72px_64px] items-center gap-3 text-sm">
            <div className={wall === activeWall ? 'text-sky-300' : 'text-slate-300'}>{wall}</div>
            <input
              type="number"
              value={palletConfig.tower.walls[wall].gridColumns}
              onChange={(event) => updateWall(wall, { gridColumns: Number(event.target.value) })}
              className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2"
            />
            <input
              type="number"
              value={palletConfig.tower.walls[wall].gridRows}
              onChange={(event) => updateWall(wall, { gridRows: Number(event.target.value) })}
              className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2"
            />
            <label className="flex items-center justify-end gap-2 text-xs text-slate-400">
              <input
                type="checkbox"
                checked={palletConfig.tower.walls[wall].enabled}
                onChange={(event) => updateWall(wall, { enabled: event.target.checked })}
              />
              on
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}
