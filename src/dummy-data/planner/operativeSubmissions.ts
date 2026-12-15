import type { ItemsListItem } from "@/types/ui";

// Photos, notes, variations and closed jobs sent from the tablets.
// The design's sample data has none waiting, so the card shows its empty state.
export const OPERATIVE_SUBMISSIONS: ItemsListItem[] = [];

export const NO_SUBMISSIONS: ItemsListItem = {
  title: "Nothing waiting",
  description:
    "Photos, notes, variations and closed jobs from the tablets land here.",
};
