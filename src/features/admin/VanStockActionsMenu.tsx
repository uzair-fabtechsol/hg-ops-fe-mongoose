// IMPORTS
import { ClipboardCheck, PackagePlus } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import type { VanStockActionsMenuProps, VanStockMode } from "@/types/admin";

import VanStockDialog from "./VanStockDialog";

// Menu of one stock row's actions: restock and correct the count
// CMP
const VanStockActionsMenu = ({ vanStock }: VanStockActionsMenuProps) => {
  // VARS
  const [mode, setMode] = useState<VanStockMode | null>(null);

  // FUNCTIONS

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={[
          {
            label: "Restock",
            icon: PackagePlus,
            onSelect: () => setMode("restock"),
          },
          {
            label: "Correct count",
            icon: ClipboardCheck,
            onSelect: () => setMode("correct"),
          },
        ]}
        label={`Actions for ${vanStock.materialDetails?.title ?? "stock"} in ${vanStock.vanDetails?.name ?? "van"}`}
      />

      {mode && (
        <VanStockDialog
          mode={mode}
          vanStock={vanStock}
          onClose={() => setMode(null)}
        />
      )}
    </>
  );
};

export default VanStockActionsMenu;
