import { useEffect } from 'react'
import { usePalletStore } from '../../stores/usePalletStore'
import { useUIStore } from '../../stores/useUIStore'

export function WallSelector() {
  const mode = usePalletStore((state) => state.palletConfig.mode)
  const setCameraView = useUIStore((state) => state.setCameraView)

  useEffect(() => {
    if (mode === 'stacked') {
      setCameraView('top')
    }
  }, [mode, setCameraView])

  return null
}
