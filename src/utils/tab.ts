// IMPORTS
import { toast } from "@/components/ui/toast";

// Opens an empty tab for a page whose address is not known yet. null when the browser blocks it
// NOTE: call it during the click, because browsers block a tab opened after a request
// FUNCTION
export const openBlankTab = () => {
  const tab = window.open("", "_blank");

  if (!tab) {
    toast.add({ type: "error", title: "Allow pop-ups to view the report" });
    return null;
  }

  tab.opener = null;

  return tab;
};
