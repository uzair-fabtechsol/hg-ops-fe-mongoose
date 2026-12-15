// IMPORTS
import { Trash2 } from "lucide-react";

import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { DELETION_REQUESTS } from "@/dummy-data/admin/retention";
import type { DeletionRequest } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";

// HELPER FUNCTIONS
const getColumns = (
  onReview: (request: DeletionRequest) => void,
): AppTableColumn<DeletionRequest>[] => [
  {
    key: "id",
    label: "Request",
    render: ({ id }) => <span className="font-semibold">{id}</span>,
  },
  { key: "subject", label: "Subject" },
  { key: "type", label: "Type" },
  { key: "received", label: "Received" },
  { key: "due", label: "Due" },
  {
    key: "status",
    label: "Status",
    render: ({ status, completedOn }) => (
      <StatusBadge
        label={completedOn ? `${status} ${completedOn}` : status}
        tone={status === "Pending" ? "warning" : "success"}
      />
    ),
  },
  {
    key: "actions",
    label: "",
    align: "right",
    render: (request) =>
      request.status === "Pending" && (
        <Button variant="destructive" onClick={() => onReview(request)}>
          Review
        </Button>
      ),
  },
];

// CMP CMP CMP
const DeletionRequestsCard = () => {
  // VARS
  const [requestToErase, setRequestToErase] = useState<DeletionRequest | null>(
    null,
  );

  // FUNCTIONS
  // TODO: erase the personal data through the API once the backend is available
  const handleErase = () => {
    if (!requestToErase) return;
    toast.add({
      type: "success",
      title: `${requestToErase.id}: personal data erased. Audited.`,
    });
  };

  // JSX JSX JSX
  return (
    <SectionCard
      title="Deletion requests (UK GDPR)"
      icon={Trash2}
      action={
        <span className="text-muted-foreground">
          Requires a second confirmation
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        <AppTable
          columns={getColumns(setRequestToErase)}
          data={DELETION_REQUESTS}
        />
        <p className="text-muted-foreground">
          Records needed for tax, safety or contractual retention are anonymised
          rather than deleted.
        </p>
      </div>
      <ConfirmDialog
        open={requestToErase !== null}
        title={`Erase personal data: ${requestToErase?.subject ?? ""}`}
        description="This cannot be undone."
        message="Name, contact details and login will be removed. Timesheets and inspection records needed for the retention period are kept with the name replaced."
        confirmLabel="Erase personal data"
        confirmWord="DELETE"
        variant="danger"
        onConfirm={handleErase}
        onClose={() => setRequestToErase(null)}
      />
    </SectionCard>
  );
};

export default DeletionRequestsCard;
