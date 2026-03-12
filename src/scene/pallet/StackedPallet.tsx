import type { ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Mesh } from 'three'
import { usePalletStore } from '../../stores/usePalletStore'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import { usePlacementStore } from '../../stores/usePlacementStore'
import { PalletLayer } from './PalletLayer'

type SceneInteractionEvent = ThreeEvent<PointerEvent | MouseEvent>

export function StackedPallet() {
  const palletConfig = usePalletStore((state) => state.palletConfig)
  const draggingProductId = useUIStore((state) => state.draggingProductId)
  const dragRotation = useUIStore((state) => state.dragRotation)
  const selectedLayerId = useUIStore((state) => state.selectedLayerId)
  const selectedSectionId = useUIStore((state) => state.selectedSectionId)
  const setSelectedLayerId = useUIStore((state) => state.setSelectedLayerId)
  const setSelectedSectionId = useUIStore((state) => state.setSelectedSectionId)
  const setGhost = useUIStore((state) => state.setGhost)
  const placeItem = usePlacementStore((state) => state.placeItem)
  const products = useProductStore((state) => state.products)
  const showGrid = useUIStore((state) => state.showGrid)

  const layerRefs = useRef<Record<string, Mesh | null>>({})

  const layerOffsets = useMemo(() => {
    let current = palletConfig.base.height
    return palletConfig.stacked.layers.map((layer) => {
      const offset = current
      current += layer.height
      return { id: layer.id, y: offset, height: layer.height }
    })
  }, [palletConfig.base.height, palletConfig.stacked.layers])

  function buildDraft(event: SceneInteractionEvent, layerId: string) {
    if (!draggingProductId || layerId !== selectedLayerId) {
      return undefined
    }

    const mesh = layerRefs.current[layerId]
    const product = products.find((entry) => entry.id === draggingProductId)
    if (!mesh || !product) {
      return undefined
    }

    const local = mesh.worldToLocal(event.point.clone())
    const layer = palletConfig.stacked.layers.find((entry) => entry.id === layerId)
    const draft = {
      productId: product.id,
      mode: 'stacked' as const,
      layerId,
      sectionId: selectedSectionId ?? layer?.sections[0]?.id,
      x: local.x + palletConfig.base.width / 2,
      z: local.z + palletConfig.base.depth / 2,
      rotation: dragRotation,
      quantity: 1,
      displayMode: 'top-down' as const,
    }
    const validation = usePlacementStore.getState().validateDraft(draft)
    return { draft, validation }
  }

  function updateDraft(event: SceneInteractionEvent, layerId: string) {
    const next = buildDraft(event, layerId)
    if (!next) {
      return
    }

    setGhost(next.draft, next.validation)
  }

  function placeFromEvent(event: SceneInteractionEvent, layerId: string) {
    event.stopPropagation()
    if (layerId !== selectedLayerId) {
      const layer = palletConfig.stacked.layers.find((entry) => entry.id === layerId)
      setSelectedLayerId(layerId)
      setSelectedSectionId(layer?.sections[0]?.id)
      return
    }

    const next = buildDraft(event, layerId)
    if (!next) {
      return
    }

    setGhost(next.draft, next.validation)
    if (next.validation.valid) {
      placeItem(next.draft)
    }
  }

  return (
    <group>
      {layerOffsets.map((layerOffset) => {
        const layer = palletConfig.stacked.layers.find((entry) => entry.id === layerOffset.id)
        if (!layer) {
          return null
        }

        return (
          <PalletLayer
            key={layer.id}
            width={palletConfig.base.width}
            depth={palletConfig.base.depth}
            layer={layer}
            y={layerOffset.y}
            selected={selectedLayerId === layer.id}
            interactive={selectedLayerId === layer.id || !draggingProductId}
            showGrid={showGrid}
            meshRef={(mesh) => {
              layerRefs.current[layer.id] = mesh
            }}
            onClick={(event) => placeFromEvent(event, layer.id)}
            onPointerMove={(event) => updateDraft(event, layer.id)}
          />
        )
      })}
    </group>
  )
}
