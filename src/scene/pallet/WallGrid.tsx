import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import { Vector3 } from 'three'

interface WallGridProps {
  width: number
  height: number
  columns: number
  rows: number
  visible: boolean
}

function buildGridLines(width: number, height: number, columns: number, rows: number) {
  const lines: Array<[Vector3, Vector3]> = []

  for (let col = 0; col <= columns; col += 1) {
    const x = -width / 2 + (col / columns) * width
    lines.push([new Vector3(x, -height / 2, 0.04), new Vector3(x, height / 2, 0.04)])
  }

  for (let row = 0; row <= rows; row += 1) {
    const y = -height / 2 + (row / rows) * height
    lines.push([new Vector3(-width / 2, y, 0.04), new Vector3(width / 2, y, 0.04)])
  }

  return lines
}

export function WallGrid({ width, height, columns, rows, visible }: WallGridProps) {
  const gridLines = useMemo(() => buildGridLines(width, height, columns, rows), [columns, height, rows, width])

  if (!visible) {
    return null
  }

  return (
    <>
      {gridLines.map(([start, end], index) => (
        <Line key={index} points={[start, end]} color="#0ea5e9" lineWidth={1} />
      ))}
    </>
  )
}
