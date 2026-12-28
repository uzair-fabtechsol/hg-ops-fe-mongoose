// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useIsMutating } from "@tanstack/react-query";
import { Package, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import CardGrid from "@/components/common/CardGrid";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import FormError from "@/components/common/FormError";
import FormInputField from "@/components/common/FormInputField";
import PageFlexCol from "@/components/common/PageFlexCol";
import StatCard from "@/components/common/StatCard";
import {
  JOB_VAN_STOCKS_PER_PAGE,
  MATERIALS_USED_MAX,
  getMaterialsUsedSchema,
} from "@/constants/stock";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import {
  useGetVanStocks,
  useRecordMaterialUsage,
  VAN_STOCK_KEYS,
} from "@/hooks/useVanStockHook";
import type { UseVanStockRequestBody } from "@/response-types/vanStockResponseType";
import type {
  JobMaterialsTabProps,
  MaterialsUsedValues,
} from "@/types/operative";
import type { StatusBadgeItem } from "@/types/ui";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";
import { getVisitMissingStep } from "@/utils/visitTimer";
import { loadMaterialsDraft, saveMaterialsDraft } from "@/utils/materialsDraft";

import JobMaterialsUsed from "./JobMaterialsUsed";

// HELPER FUNCTIONS
// Only a count that needs attention has a badge
const getStockBadges = (quantity: number): StatusBadgeItem[] | undefined => {
  if (quantity < 0) return [{ label: "Below zero", tone: "danger" }];
  if (quantity === 0) return [{ label: "None left", tone: "warning" }];
};

// The material in the van of the gang the leader leads, one card for each, with the amount the leader used
// NOTE: what is submitted is taken from the van
// CMP
const JobMaterialsTab = ({ visitId }: JobMaterialsTabProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // NOTE: without a van ID the server returns the leader's own van
  const {
    data: response,
    error,
    isPending: isLoadingStocks,
    isPlaceholderData: isLoadingPage,
  } = useGetVanStocks({
    page,
    limit: JOB_VAN_STOCKS_PER_PAGE,
    search: search || undefined,
    sortBy: "updatedAt",
  });
  const vanStocks = response?.data.vanStocks ?? [];
  const pagination = response?.data.pagination;
  // NOTE: a count corrected or removed elsewhere can leave the last page empty, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);
  // NOTE: the van is known only from its stock rows, so it is kept for when a search leaves none
  const rowVan = vanStocks[0]?.vanDetails;
  const [van, setVan] = useState(rowVan);
  if (rowVan && rowVan._id !== van?._id) setVan(rowVan);
  // The server records material only on an ongoing visit, after the arrival, the safety answers and a before photo
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  const isOngoing = visit?.status === "ongoing";
  const missingStep =
    visit && isOngoing ? getVisitMissingStep(visit, "work") : null;
  const canRecord = isOngoing && missingStep === null;
  const { mutate: recordUsage } = useRecordMaterialUsage();
  // NOTE: also true for a save started before this tab was opened again
  const isSaving = useIsMutating({ mutationKey: VAN_STOCK_KEYS.use }) > 0;
  // The amounts waiting for the leader to confirm them
  const [toRecord, setToRecord] = useState<
    UseVanStockRequestBody["materials"] | null
  >(null);
  // What was typed for this visit and not yet submitted
  const [draft] = useState(() => loadMaterialsDraft(visitId));

  // The count of every material seen so far, as an amount can be on a card that is no longer on the screen
  const [inVan, setInVan] = useState<Record<string, number>>(draft.inVan);
  const changedCounts = vanStocks.flatMap(({ materialDetails, quantity }) =>
    materialDetails && inVan[materialDetails._id] !== quantity
      ? [[materialDetails._id, quantity] as const]
      : [],
  );
  if (changedCounts.length > 0) {
    setInVan({ ...inVan, ...Object.fromEntries(changedCounts) });
  }

  // NOTE: the form keeps the amounts of cards that another page or search has taken off the screen
  const {
    control,
    handleSubmit,
    reset,
    setError,
    subscribe,
    formState: { errors },
  } = useForm<MaterialsUsedValues>({
    resolver: zodResolver(getMaterialsUsedSchema(inVan)),
    // An amount that is too high is shown while it is typed
    mode: "onChange",
    defaultValues: { used: draft.used },
  });

  // Every change to an amount is saved on this device
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) =>
          saveMaterialsDraft(visitId, { used: values.used, inVan }),
      }),
    [subscribe, visitId, inVan],
  );

  // When a save ends, the fields show what is still unsent: nothing after a success, the same amounts after a failure
  const wasSaving = useRef(isSaving);
  useEffect(() => {
    if (wasSaving.current && !isSaving) {
      const zeros = Object.fromEntries(
        Object.keys(inVan).map((materialId) => [materialId, "0"]),
      );
      reset({ used: { ...zeros, ...loadMaterialsDraft(visitId).used } });
    }
    wasSaving.current = isSaving;
  }, [isSaving, inVan, visitId, reset]);

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleValidSubmit = ({ used }: MaterialsUsedValues) => {
    const materials = Object.entries(used)
      .map(([materialId, amount]) => ({
        materialId,
        amountUsed: Number(amount),
      }))
      .filter(({ amountUsed }) => amountUsed > 0);

    if (materials.length === 0) {
      setError("root", { message: "Enter how much you used first" });
      return;
    }

    if (materials.length > MATERIALS_USED_MAX) {
      setError("root", {
        message: `Submit at most ${MATERIALS_USED_MAX} materials at once`,
      });
      return;
    }

    setToRecord(materials);
  };

  const handleCloseConfirm = () => setToRecord(null);

  const handleConfirm = () => {
    if (!van || !toRecord) return;

    recordUsage(
      { vanId: van._id, jobVisitId: visitId, materials: toRecord },
      { onSettled: handleCloseConfirm },
    );
  };

  // A wrong amount can be on a card that is not on the screen
  const handleInvalidSubmit = () => {
    setError("root", {
      message: "Check the amounts entered, including on other pages",
    });
  };

  // JSX
  if (visit?.materialsUsed?.length) {
    return <JobMaterialsUsed materialsUsed={visit.materialsUsed} />;
  }

  if (error && !response) {
    return (
      <AppAlert
        variant="warning"
        title={getApiErrorMessage(error) ?? "The van stock could not be loaded"}
      />
    );
  }

  return (
    <PageFlexCol>
      <div className="flex flex-col gap-4">
        {van && (
          <p className="text-muted-foreground">
            In {van.name} ({van.registrationNumber})
          </p>
        )}

        {visit && !canRecord && (
          <AppAlert
            variant="info"
            title={
              missingStep
                ? `${missingStep} first`
                : "Material can only be recorded while the visit is ongoing"
            }
          />
        )}

        <AppSearchBar
          placeholder="Search materials"
          onChange={handleSearchChange}
        />

        <ConfirmDialog
          open={toRecord !== null}
          onClose={handleCloseConfirm}
          variant="warning"
          title="Record the material used?"
          description="This can be done only once for this visit."
          message={`${toRecord?.length ?? 0} material(s) will be taken from the van. Check every amount first, as you cannot add to it or change it later.`}
          confirmLabel="Record"
          onConfirm={handleConfirm}
          isPending={isSaving}
        />

        {isLoadingStocks ? (
          <AppLoader />
        ) : (
          <>
            {vanStocks.length === 0 && (
              <p className="text-muted-foreground">
                {search ? "No materials match your search" : "No stock to show"}
              </p>
            )}

            <form
              onSubmit={handleSubmit(handleValidSubmit, handleInvalidSubmit)}
              noValidate
              className="flex flex-col gap-4"
            >
              <CardGrid
                columns={3}
                className={isLoadingPage ? "opacity-50" : ""}
              >
                {vanStocks.map(
                  ({ _id, materialDetails, quantity, updatedAt }) => (
                    <StatCard
                      key={_id}
                      label={materialDetails?.title ?? "—"}
                      value={formatQuantity(quantity)}
                      icon={Package}
                      description={
                        materialDetails
                          ? `Unit: ${getUnitLabel(materialDetails.unit)}`
                          : ""
                      }
                      badges={getStockBadges(quantity)}
                      details={[
                        { label: "Last changed", value: formatDate(updatedAt) },
                      ]}
                    >
                      {materialDetails && (
                        <FormInputField
                          control={control}
                          name={`used.${materialDetails._id}`}
                          label={`How much you used (${getUnitLabel(materialDetails.unit)})`}
                          inputMode="decimal"
                          defaultValue="0"
                          disabled={!canRecord || isSaving}
                          // Typing replaces the amount instead of adding to it
                          onFocus={(event) => event.target.select()}
                          error={errors.used?.[materialDetails._id]?.message}
                        />
                      )}
                    </StatCard>
                  ),
                )}
              </CardGrid>

              <p className="text-muted-foreground">
                What you type is kept on this device until you submit it.
              </p>

              <FormError message={errors.root?.message} />

              <AppButton
                type="submit"
                loading={isSaving}
                disabled={!canRecord}
                leftIcon={<AppIcon icon={Send} inheritColor />}
                className="self-end"
              >
                Submit
              </AppButton>
            </form>

            <AppPagination
              page={pagination?.page ?? page}
              pageCount={pagination?.totalPages ?? 1}
              onPageChange={setPage}
              isDisabled={isLoadingPage}
            />
          </>
        )}
      </div>
    </PageFlexCol>
  );
};

export default JobMaterialsTab;
