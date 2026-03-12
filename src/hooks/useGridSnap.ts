import { usePlacementStore } from '../stores/usePlacementStore'
import type { PlacementDraft } from '../types/placement'

export function useGridSnap() {
  const validateDraft = usePlacementStore((state) => state.validateDraft)
  return (draft: PlacementDraft) => validateDraft(draft)
}
