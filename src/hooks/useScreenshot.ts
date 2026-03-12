import { exportShellPng, exportViewportPng } from '../services/exportService'

export function useScreenshot() {
  return {
    exportViewportPng,
    exportShellPng,
  }
}
