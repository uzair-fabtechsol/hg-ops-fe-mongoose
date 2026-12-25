// IMPORTS
import { CloudOff } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import EmptyState from "@/components/common/EmptyState";
import KeyValueList from "@/components/common/KeyValueList";
import { useGetSupplier } from "@/hooks/useSupplierHook";
import type { SupplierDetailsDialogProps } from "@/types/admin";

// Everything saved about one supplier
// NOTE: mount it only while it is open, so the details are read only then
// CMP
const SupplierDetailsDialog = ({
  supplierId,
  onClose,
}: SupplierDetailsDialogProps) => {
  // VARS
  const { data, isPending, isError, refetch } = useGetSupplier(supplierId);
  const supplier = data?.data.supplier;

  // FUNCTIONS

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="info"
      title="Supplier details"
      description={supplier?.name ?? "The saved details."}
      isLoading={isPending}
    >
      {isError && (
        <EmptyState
          icon={CloudOff}
          title="The supplier could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      )}

      {supplier && (
        <KeyValueList
          items={[
            { label: "Name", value: supplier.name },
            {
              label: "Categories",
              value: supplier.categoryDetails
                .map(({ title }) => title)
                .join(", "),
            },
            { label: "Contact name", value: supplier.contactName ?? "—" },
            { label: "Phone", value: supplier.phone ?? "—" },
            { label: "Email", value: supplier.email ?? "—" },
            { label: "Full address", value: supplier.fullAddress ?? "—" },
            { label: "VAT number", value: supplier.vatNumber ?? "—" },
            {
              label: "Payment term",
              value:
                supplier.paymentTermDays === null
                  ? "—"
                  : `${supplier.paymentTermDays} days`,
            },
            { label: "Description", value: supplier.description ?? "—" },
            {
              label: "Status",
              value: supplier.status === "active" ? "Active" : "Inactive",
            },
          ]}
        />
      )}
    </AppDialog>
  );
};

export default SupplierDetailsDialog;
