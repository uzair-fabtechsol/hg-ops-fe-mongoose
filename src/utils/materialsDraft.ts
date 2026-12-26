// IMPORTS
import type { MaterialsDraft } from "@/types/operative";

// The amounts a leader typed but has not submitted, kept on this device for each visit
// HELPER FUNCTIONS
const getDraftKey = (visitId: string) => `materialsUsed:${visitId}`;

const getEmptyDraft = (): MaterialsDraft => ({ used: {}, inVan: {} });

// FUNCTION
export const loadMaterialsDraft = (visitId: string): MaterialsDraft => {
  try {
    const saved = localStorage.getItem(getDraftKey(visitId));

    return saved
      ? { ...getEmptyDraft(), ...JSON.parse(saved) }
      : getEmptyDraft();
  } catch {
    // Storage that is blocked or damaged only means there is nothing to restore
    return getEmptyDraft();
  }
};

// FUNCTION
export const clearMaterialsDraft = (visitId: string) => {
  localStorage.removeItem(getDraftKey(visitId));
};

// Keeps only the amounts above zero, each with the count the van held, so the limit still applies to a card that is not loaded
// FUNCTION
export const saveMaterialsDraft = (
  visitId: string,
  { used, inVan }: MaterialsDraft,
) => {
  const entries = Object.entries(used).filter(
    ([, amount]) => amount && Number(amount) !== 0,
  );

  if (entries.length === 0) {
    clearMaterialsDraft(visitId);
    return;
  }

  localStorage.setItem(
    getDraftKey(visitId),
    JSON.stringify({
      used: Object.fromEntries(entries),
      inVan: Object.fromEntries(
        entries.map(([materialId]) => [materialId, inVan[materialId]]),
      ),
    }),
  );
};
