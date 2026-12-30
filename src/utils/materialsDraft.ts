// IMPORTS
import type { MaterialsUsedValues } from "@/types/operative";

// The amounts a leader typed but has not submitted, kept on this device for each visit
// HELPER FUNCTIONS
const getDraftKey = (visitId: string) => `materialsUsed:${visitId}`;

const getEmptyDraft = (): MaterialsUsedValues => ({ used: {} });

// FUNCTION
export const loadMaterialsDraft = (visitId: string): MaterialsUsedValues => {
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
  try {
    localStorage.removeItem(getDraftKey(visitId));
  } catch (error) {
    console.warn(
      "The typed amounts could not be removed from this device",
      error,
    );
  }
};

// Keeps only the amounts that differ from what the visit has
// FUNCTION
export const saveMaterialsDraft = (
  visitId: string,
  { used }: MaterialsUsedValues,
  recorded: Record<string, number>,
) => {
  // NOTE: an emptied amount of a material on the visit is a change too, as it removes it
  const entries = Object.entries(used).filter(
    ([materialId, amount]) =>
      amount !== undefined && Number(amount) !== (recorded[materialId] ?? 0),
  );

  if (entries.length === 0) {
    clearMaterialsDraft(visitId);
    return;
  }

  try {
    localStorage.setItem(
      getDraftKey(visitId),
      JSON.stringify({ used: Object.fromEntries(entries) }),
    );
  } catch (error) {
    console.warn("The typed amounts could not be saved on this device", error);
  }
};
