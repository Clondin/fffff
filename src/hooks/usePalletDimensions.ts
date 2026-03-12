import { usePalletStore } from '../stores/usePalletStore'
import { getTotalStackHeight } from '../utils/dimensions'

export function usePalletDimensions() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  return {
    ...palletConfig.base,
    wallHeight: palletConfig.tower.wallHeight,
    totalHeight: getTotalStackHeight(palletConfig),
  }
}
