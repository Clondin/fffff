import { useMemo } from 'react'
import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'

export function SectionSettings() {
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const selectedSectionId = useUIStore((state) => state.selectedSectionId)
  const setSelectedSectionId = useUIStore((state) => state.setSelectedSectionId)
  const layer = usePalletStore((state) =>
    state.palletConfig.stacked.layers.find((entry) => entry.id === selectedLayerId),
  )
  const addSection = usePalletStore((state) => state.addSection)
  const removeSection = usePalletStore((state) => state.removeSection)
  const updateSection = usePalletStore((state) => state.updateSection)

  const section = useMemo(
    () => layer?.sections.find((entry) => entry.id === selectedSectionId) ?? layer?.sections[0],
    [layer, selectedSectionId],
  )

  if (!layer) {
    return null
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-white">Sections</div>
          <div className="text-xs text-slate-400">Bounds are normalized 0-1</div>
        </div>
        <button className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-300" onClick={() => addSection(layer.id)}>
          Add Section
        </button>
      </div>
      <div className="mt-3 grid gap-2">
        {layer.sections.map((entry) => (
          <button
            key={entry.id}
            className={`flex items-center justify-between rounded-2xl border px-3 py-2 text-left text-sm ${section?.id === entry.id ? 'border-amber-300/40 bg-amber-300/10 text-amber-100' : 'border-white/10 bg-slate-900/60 text-slate-200'}`}
            onClick={() => setSelectedSectionId(entry.id)}
          >
            <span>{entry.name}</span>
            <span className="text-xs text-slate-400">
              {Math.round(entry.bounds.width * 100)}% x {Math.round(entry.bounds.depth * 100)}%
            </span>
          </button>
        ))}
      </div>
      {section ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <input className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" value={section.name} onChange={(event) => updateSection(layer.id, section.id, { name: event.target.value })} />
          <input className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" value={section.color ?? '#a855f7'} onChange={(event) => updateSection(layer.id, section.id, { color: event.target.value })} />
          <input className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" type="number" step="0.05" value={section.bounds.x} onChange={(event) => updateSection(layer.id, section.id, { bounds: { ...section.bounds, x: Number(event.target.value) } })} />
          <input className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" type="number" step="0.05" value={section.bounds.z} onChange={(event) => updateSection(layer.id, section.id, { bounds: { ...section.bounds, z: Number(event.target.value) } })} />
          <input className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" type="number" step="0.05" value={section.bounds.width} onChange={(event) => updateSection(layer.id, section.id, { bounds: { ...section.bounds, width: Number(event.target.value) } })} />
          <input className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" type="number" step="0.05" value={section.bounds.depth} onChange={(event) => updateSection(layer.id, section.id, { bounds: { ...section.bounds, depth: Number(event.target.value) } })} />
          {layer.sections.length > 1 ? (
            <button className="col-span-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200" onClick={() => removeSection(layer.id, section.id)}>
              Remove Section
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
