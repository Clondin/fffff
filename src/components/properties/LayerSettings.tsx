import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'

export function LayerSettings() {
  const layers = usePalletStore((state) => state.palletConfig.stacked.layers)
  const addLayer = usePalletStore((state) => state.addLayer)
  const removeLayer = usePalletStore((state) => state.removeLayer)
  const updateLayer = usePalletStore((state) => state.updateLayer)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const setSelectedLayerId = useUIStore((state) => state.setSelectedLayerId)
  const setSelectedSectionId = useUIStore((state) => state.setSelectedSectionId)

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-white">Layers</div>
          <div className="text-xs text-slate-400">Used in stacked mode</div>
        </div>
        <button className="rounded-full bg-amber-300 px-4 py-2 text-sm text-slate-950" onClick={addLayer}>
          Add Layer
        </button>
      </div>

      <div className="mt-3 space-y-3">
        {layers.map((layer) => (
          <div key={layer.id} className="rounded-2xl border border-white/10 p-4">
            <div className="flex items-center justify-between">
              <button
                className={selectedLayerId === layer.id ? 'text-amber-300' : 'text-white'}
                onClick={() => {
                  setSelectedLayerId(layer.id)
                  setSelectedSectionId(layer.sections[0]?.id)
                }}
              >
                {layer.name}
              </button>
              {layers.length > 1 ? (
                <button className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300" onClick={() => removeLayer(layer.id)}>
                  Remove
                </button>
              ) : null}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <input
                className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm"
                value={layer.name}
                onChange={(event) => updateLayer(layer.id, { name: event.target.value })}
              />
              <input
                className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm"
                type="number"
                value={layer.height}
                onChange={(event) => updateLayer(layer.id, { height: Number(event.target.value) })}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
