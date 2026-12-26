// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck, PackagePlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  CORRECT_STOCK_SCHEMA,
  RESTOCK_SCHEMA,
  STOCK_OPTIONS_PER_PAGE,
} from "@/constants/stock";
import { useGetMaterials } from "@/hooks/useMaterialHook";
import { useGetVans } from "@/hooks/useVanHook";
import { useCorrectVanStock, useRestockVan } from "@/hooks/useVanStockHook";
import type { VanStockDialogProps, VanStockValues } from "@/types/admin";
import { getUnitLabel } from "@/utils/material";

// Form to add material to a van, or to correct the count of what is in it
// NOTE: mount it only while it is open, so it always starts empty or from the chosen row
// CMP
const VanStockDialog = ({ mode, onClose, vanStock }: VanStockDialogProps) => {
  // VARS
  const isRestock = mode === "restock";
  const van = vanStock?.vanDetails;
  const material = vanStock?.materialDetails;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VanStockValues>({
    resolver: zodResolver(isRestock ? RESTOCK_SCHEMA : CORRECT_STOCK_SCHEMA),
    defaultValues: {
      vanId: van?._id ?? "",
      materialId: material?._id ?? "",
      quantity: "",
      note: "",
    },
  });

  // NOTE: stock is added only to an active van and of an active material. A correction must also reach the inactive ones.
  const status = isRestock ? "active" : undefined;

  const [vanSearch, setVanSearch] = useState("");
  const [vanPage, setVanPage] = useState(1);
  const vans = useGetVans({
    page: vanPage,
    limit: STOCK_OPTIONS_PER_PAGE,
    search: vanSearch || undefined,
    status,
    sortBy: "name",
    sortOrder: "asc",
  });
  const vanOptions =
    vans.data?.data.vans.map(({ _id, name, registrationNumber }) => ({
      value: _id,
      label: `${name} (${registrationNumber})`,
    })) ?? [];
  const initialVans = van
    ? [{ value: van._id, label: `${van.name} (${van.registrationNumber})` }]
    : [];

  const [materialSearch, setMaterialSearch] = useState("");
  const [materialPage, setMaterialPage] = useState(1);
  const materials = useGetMaterials({
    page: materialPage,
    limit: STOCK_OPTIONS_PER_PAGE,
    search: materialSearch || undefined,
    status,
    sortBy: "title",
    sortOrder: "asc",
  });
  const materialOptions =
    materials.data?.data.materials.map(({ _id, title }) => ({
      value: _id,
      label: title,
    })) ?? [];
  const initialMaterials = material
    ? [{ value: material._id, label: material.title }]
    : [];
  // The unit of the chosen material, kept because a new search can drop it from the list
  const [unit, setUnit] = useState(material?.unit);

  const { mutate: restockVan, isPending: isRestocking } = useRestockVan();
  const { mutate: correctStock, isPending: isCorrecting } =
    useCorrectVanStock();
  const isSaving = isRestocking || isCorrecting;

  const quantityLabel = isRestock ? "Quantity added" : "Counted quantity";

  // FUNCTIONS
  // A new search starts again from the first page
  const handleVanSearch = (value: string) => {
    setVanSearch(value);
    setVanPage(1);
  };

  const handleMaterialSearch = (value: string) => {
    setMaterialSearch(value);
    setMaterialPage(1);
  };

  const handleMaterialChange = (materialId: string) => {
    setUnit(
      materials.data?.data.materials.find(({ _id }) => _id === materialId)
        ?.unit,
    );
  };

  const handleValidSubmit = ({ quantity, note, ...ids }: VanStockValues) => {
    const body = { ...ids, quantity: Number(quantity) };

    if (isRestock) {
      restockVan({ ...body, note: note || null }, { onSuccess: onClose });
      return;
    }

    correctStock({ ...body, note }, { onSuccess: onClose });
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={isRestock ? PackagePlus : ClipboardCheck}
      title={isRestock ? "Restock van" : "Correct count"}
      description={
        isRestock
          ? "Add material to a van."
          : "Set what was counted in the van."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isRestock ? "Restock van" : "Save count"}
        </AppButton>
      }
    >
      <FormSearchSelect
        control={control}
        name="vanId"
        label="Van"
        placeholder="Choose the van"
        searchPlaceholder="Name or registration"
        options={vanOptions}
        initialOptions={initialVans}
        onSearchChange={handleVanSearch}
        page={vanPage}
        pageCount={vans.data?.data.pagination.totalPages ?? 1}
        totalCount={vans.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setVanPage}
        isLoading={vans.isFetching}
        emptyText={
          vans.isError ? "The vans could not be loaded" : "No vans found"
        }
        error={errors.vanId?.message}
      />

      <FormSearchSelect
        control={control}
        name="materialId"
        label="Material"
        placeholder="Choose the material"
        searchPlaceholder="Search materials"
        options={materialOptions}
        initialOptions={initialMaterials}
        onChange={handleMaterialChange}
        onSearchChange={handleMaterialSearch}
        page={materialPage}
        pageCount={materials.data?.data.pagination.totalPages ?? 1}
        totalCount={materials.data?.data.pagination.totalDocuments ?? 0}
        onPageChange={setMaterialPage}
        isLoading={materials.isFetching}
        emptyText={
          materials.isError
            ? "The materials could not be loaded"
            : "No materials found"
        }
        error={errors.materialId?.message}
      />

      <FormInputField
        control={control}
        name="quantity"
        type="number"
        step="any"
        inputMode="decimal"
        label={
          unit ? `${quantityLabel} (${getUnitLabel(unit)})` : quantityLabel
        }
        error={errors.quantity?.message}
      />

      <FormTextareaField
        control={control}
        name="note"
        label={isRestock ? "Note (optional)" : "Why was the count wrong?"}
        rows={3}
        error={errors.note?.message}
      />
    </AppDialog>
  );
};

export default VanStockDialog;
