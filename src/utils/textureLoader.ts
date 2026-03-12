import { TextureLoader } from 'three'

const loader = new TextureLoader()

export function loadTexture(url?: string) {
  if (!url) {
    return undefined
  }

  try {
    return loader.load(url)
  } catch {
    return undefined
  }
}
