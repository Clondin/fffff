import { Line } from '@react-three/drei'
import { Vector3 } from 'three'
import type { SectionConfig } from '../../types/pallet'

interface SectionDividerProps {
  width: number
  depth: number
  section: SectionConfig
}

export function SectionDivider({ width, depth, section }: SectionDividerProps) {
  const left = -width / 2 + section.bounds.x * width
  const top = -depth / 2 + section.bounds.z * depth
  const points = [
    new Vector3(left, 0.08, top),
    new Vector3(left + section.bounds.width * width, 0.08, top),
    new Vector3(left + section.bounds.width * width, 0.08, top + section.bounds.depth * depth),
    new Vector3(left, 0.08, top + section.bounds.depth * depth),
    new Vector3(left, 0.08, top),
  ]

  return <Line points={points} color={section.color ?? '#a855f7'} lineWidth={1} />
}
