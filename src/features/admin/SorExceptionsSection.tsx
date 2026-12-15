// IMPORTS
import { TriangleAlert } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  SOR_EXCEPTIONS,
  SOR_EXCEPTIONS_COUNT,
  SOR_MORE_EXCEPTIONS,
} from "@/dummy-data/admin/sor";
import type { SorException } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";

// HELPER FUNCTIONS
// TODO: resolve the exception through the API once the backend is available
const showResult = (title: string) => toast.add({ type: "success", title });

// CONSTANTS
const COLUMNS: AppTableColumn<SorException>[] = [
  { key: "row", label: "Row" },
  {
    key: "code",
    label: "Code",
    render: ({ code }) => <span className="font-semibold">{code || "–"}</span>,
  },
  {
    key: "problem",
    label: "Problem",
    render: ({ problem, isDuplicate }) => (
      <StatusBadge label={problem} tone={isDuplicate ? "warning" : "danger"} />
    ),
  },
  { key: "detail", label: "Detail" },
  {
    key: "actions",
    label: "",
    align: "right",
    render: ({ isDuplicate }) =>
      isDuplicate ? (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => showResult("Kept existing entry")}
          >
            Keep existing
          </Button>
          <Button
            variant="outline"
            onClick={() => showResult("Replaced with new rate. Audited.")}
          >
            Replace
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          onClick={() => showResult("Row fixed and imported")}
        >
          Fix row
        </Button>
      ),
  },
];

// CMP CMP CMP
const SorExceptionsSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      <Alert variant="warning">
        <TriangleAlert />
        <AlertDescription>
          <b>{SOR_EXCEPTIONS_COUNT} rows were not imported.</b> Fix them and
          re-import the rows, or exclude them. Duplicate codes are never
          overwritten silently.
        </AlertDescription>
      </Alert>

      <AppTable columns={COLUMNS} data={SOR_EXCEPTIONS} />

      <p className="text-center text-muted-foreground">
        + {SOR_MORE_EXCEPTIONS} more exceptions
      </p>
    </div>
  );
};

export default SorExceptionsSection;
