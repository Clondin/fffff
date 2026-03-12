import type { PalletMode } from '../../types/pallet'

interface ModeSwitchProps {
  mode: PalletMode
  onChange: (mode: PalletMode) => void
}

export function ModeSwitch({ mode, onChange }: ModeSwitchProps) {
  return (
    <div className="flex rounded-full border border-white/10 bg-slate-950/60 p-1">
      <button
        className={`rounded-full px-4 py-2 text-sm ${mode === 'display-tower' ? 'bg-sky-400 text-slate-950' : 'text-slate-300'}`}
        onClick={() => onChange('display-tower')}
      >
        Display Tower
      </button>
      <button
        className={`rounded-full px-4 py-2 text-sm ${mode === 'stacked' ? 'bg-amber-300 text-slate-950' : 'text-slate-300'}`}
        onClick={() => onChange('stacked')}
      >
        Stacked Pallet
      </button>
    </div>
  )
}
