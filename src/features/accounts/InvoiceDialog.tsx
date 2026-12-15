// IMPORTS
import { Download } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import { Button } from "@/components/ui/button";
import type { InvoiceView } from "@/types/accounts";

// TYPES
type InvoiceDialogProps = {
  // What to show, or null when the dialog is closed
  view: InvoiceView | null;
  onClose: () => void;
  onDownload: (extension: "html" | "csv") => void;
};

// CMP CMP CMP
const InvoiceDialog = ({ view, onClose, onDownload }: InvoiceDialogProps) => {
  // VARS

  // FUNCTIONS

  if (!view) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="info"
      title={view.title}
      description="Download or export it."
      footer={
        <>
          <Button to="/accounts/invoicing-and-exports" variant="outline">
            Go to Roofing export
          </Button>

          <Button variant="outline" onClick={() => onDownload("csv")}>
            Download CSV
          </Button>
          <Button leftIcon={<Download />} onClick={() => onDownload("html")}>
            Download invoice
          </Button>
        </>
      }
    >
      <p className="text-muted-foreground">{view.text}</p>
    </AppDialog>
  );
};

export default InvoiceDialog;
