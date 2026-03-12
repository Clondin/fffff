import { PALLET_PRESETS } from '../../utils/palletPresets'
import { usePalletStore } from '../../stores/usePalletStore'
import { usePalletDimensions } from '../../hooks/usePalletDimensions'

function NumericField({
  label,
  value,
  onChange,
  step = 1,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  step?: number
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-300">
      <span>{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
      />
    </label>
  )
}

export function PalletSettings() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const updateBase = usePalletStore((state) => state.updateBase)
  const updateTower = usePalletStore((state) => state.updateTower)
  const updateConstraints = usePalletStore((state) => state.updateConstraints)
  const dimensions = usePalletDimensions()

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-white">Pallet Settings</div>
          <div className="text-xs text-slate-400">Dimensions and physical limits</div>
        </div>
        <select
          value={palletConfig.base.preset ?? 'custom'}
          onChange={(event) => {
            const next = event.target.value as keyof typeof PALLET_PRESETS | 'custom'
            if (next === 'custom') {
              updateBase({ preset: 'custom' })
              return
            }
            updateBase({ ...PALLET_PRESETS[next], preset: next })
          }}
          className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-200"
        >
          <option value="48x40">48x40</option>
          <option value="48x48">48x48</option>
          <option value="42x42">42x42</option>
          <option value="48x42">48x42</option>
          <option value="custom">custom</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <NumericField label="Width" value={palletConfig.base.width} onChange={(value) => updateBase({ width: value, preset: 'custom' })} />
        <NumericField label="Depth" value={palletConfig.base.depth} onChange={(value) => updateBase({ depth: value, preset: 'custom' })} />
        <NumericField label="Base Height" value={palletConfig.base.height} onChange={(value) => updateBase({ height: value })} />
        <NumericField label="Tower Height" value={palletConfig.tower.wallHeight} onChange={(value) => updateTower({ wallHeight: value })} />
        <NumericField label="Max Weight" value={palletConfig.constraints.maxWeight} onChange={(value) => updateConstraints({ maxWeight: value })} />
        <NumericField label="Max Height" value={palletConfig.constraints.maxHeight} onChange={(value) => updateConstraints({ maxHeight: value })} />
      </div>
      <div className="mt-4 text-xs text-slate-400">
        Current total structural height: {dimensions.totalHeight}"
      </div>
    </div>
  )
}
