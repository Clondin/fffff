import { usePlacementStore } from '../stores/usePlacementStore'
import type { PlacementDraft } from '../types/placement'

export function useCollisionCheck() {
  const validateDraft = usePlacementStore((state) => state.validateDraft)
  return (draft: PlacementDraft) => validateDraft(draft).valid
}
