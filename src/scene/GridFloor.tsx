import { Grid } from '@react-three/drei'
import { useUIStore } from '../stores/useUIStore'

export function GridFloor() {
  const showGrid = useUIStore((state) => state.showGrid)
  if (!showGrid) {
    return null
  }

  return (
    <Grid
      args={[180, 180]}
      position={[0, 0, 0]}
      cellColor="#1e293b"
      sectionColor="#334155"
      fadeDistance={160}
      fadeStrength={1}
    />
  )
}
