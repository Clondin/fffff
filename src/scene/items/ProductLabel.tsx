import { Html } from '@react-three/drei'

interface ProductLabelProps {
  sku: string
  y: number
}

export function ProductLabel({ sku, y }: ProductLabelProps) {
  return (
    <Html position={[0, y, 0]} center>
      <div className="rounded-full border border-white/10 bg-slate-950/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-slate-100">
        {sku}
      </div>
    </Html>
  )
}
