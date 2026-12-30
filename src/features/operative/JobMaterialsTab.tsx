// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useIsMutating } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
import PageFlexCol from "@/components/common/PageFlexCol";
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
import { getApiErrorMessage } from "@/utils/apiError";
import { getVisitMissingStep } from "@/utils/visitTimer";
import { loadMaterialsDraft, saveMaterialsDraft } from "@/utils/materialsDraft";

import JobMaterialCard from "./JobMaterialCard";
import JobMaterialsUsed from "./JobMaterialsUsed";

// HELPER FUNCTIONS
// The recorded amounts as the fields hold them
const toTypedAmounts = (amounts: Record<string, number>) =>
  Object.fromEntries(
    Object.entries(amounts).map(([materialId, amount]) => [
      materialId,
      String(amount),
    ]),
  );

// The material used on the visit and the rest of the van of the gang the leader leads, one card for each, with the amount the leader used
// NOTE: what is submitted is the whole list of the visit, and it can be changed until the visit is completed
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
  const materialsUsed = visit?.materialsUsed;
  // What the visit has now, by material ID
  const recorded = useMemo(
    () =>
      Object.fromEntries(
        (materialsUsed ?? []).map(({ materialId, amountUsed }) => [
          materialId,
          amountUsed,
        ]),
      ),
    [materialsUsed],
  );
  const hasRecorded = Boolean(materialsUsed?.length);
  // The materials of the van that are not on the visit yet
  const otherStocks = vanStocks.filter(
    ({ materialDetails }) =>
      materialDetails && !(materialDetails._id in recorded),
  );
  const { mutate: recordUsage } = useRecordMaterialUsage();
  // NOTE: also true for a save started before this tab was opened again
  const isSaving = useIsMutating({ mutationKey: VAN_STOCK_KEYS.use }) > 0;
  // The amounts waiting for the leader to confirm them
  const [toRecord, setToRecord] = useState<
    UseVanStockRequestBody["materials"] | null
  >(null);
  // The changes typed for this visit and not yet submitted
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
    resolver: zodResolver(getMaterialsUsedSchema(inVan, recorded)),
    // An amount that is too high is shown while it is typed
    mode: "onChange",
    defaultValues: { used: { ...toTypedAmounts(recorded), ...draft.used } },
  });

  // Every change to an amount is saved on this device
  // NOTE: not before the visit is loaded, as a change cannot be told apart from what it has
  const isVisitLoaded = visit !== undefined;
  useEffect(() => {
    if (!isVisitLoaded) return;

    return subscribe({
      formState: { values: true },
      callback: ({ values }) =>
        saveMaterialsDraft(visitId, { used: values.used, inVan }, recorded),
    });
  }, [subscribe, visitId, inVan, recorded, isVisitLoaded]);

  // When a save ends or the list of the visit changes, the fields show that list with what is still unsent on top
  const wasSaving = useRef(isSaving);
  const shownRecorded = useRef(recorded);
  useEffect(() => {
    const hasSaveEnded = wasSaving.current && !isSaving;
    wasSaving.current = isSaving;
    if (!hasSaveEnded && shownRecorded.current === recorded) return;
    shownRecorded.current = recorded;

    const zeros = Object.fromEntries(
      Object.keys(inVan).map((materialId) => [materialId, "0"]),
    );
    reset({
      used: {
        ...zeros,
        ...toTypedAmounts(recorded),
        ...loadMaterialsDraft(visitId).used,
      },
    });
  }, [isSaving, recorded, inVan, visitId, reset]);

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleValidSubmit = ({ used }: MaterialsUsedValues) => {
    // NOTE: a material left out goes back to the van, so what the visit has is kept unless it was changed
    const materials = Object.entries({ ...toTypedAmounts(recorded), ...used })
      .map(([materialId, amount]) => ({
        materialId,
        amountUsed: Number(amount),
      }))
      .filter(({ amountUsed }) => amountUsed > 0);

    const isUnchanged =
      materials.length === Object.keys(recorded).length &&
      materials.every(
        ({ materialId, amountUsed }) => recorded[materialId] === amountUsed,
      );

    if (isUnchanged) {
      setError("root", {
        message: hasRecorded
          ? "Change an amount first"
          : "Enter how much you used first",
      });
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

  const getConfirmMessage = () => {
    if (!toRecord) return "";

    const sent = new Set(toRecord.map(({ materialId }) => materialId));
    const removed = Object.keys(recorded).filter(
      (materialId) => !sent.has(materialId),
    ).length;

    return [
      `${toRecord.length} material(s) will be on this visit.`,
      removed > 0 && `${removed} will be removed and go back to the van.`,
      "You can change this until the visit is completed.",
    ]
      .filter(Boolean)
      .join(" ");
  };

  // A wrong amount can be on a card that is not on the screen
  const handleInvalidSubmit = () => {
    setError("root", {
      message: "Check the amounts entered, including on other pages",
    });
  };

  // JSX
  if (visit && !isOngoing && visit.materialsUsed?.length) {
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
          title={
            hasRecorded
              ? "Save the changes to the material?"
              : "Record the material used?"
          }
          description="Only the difference is taken from the van or put back."
          message={getConfirmMessage()}
          confirmLabel={hasRecorded ? "Save" : "Record"}
          onConfirm={handleConfirm}
          isPending={isSaving}
        />

        {isLoadingStocks ? (
          <AppLoader />
        ) : (
          <>
            <form
              onSubmit={handleSubmit(handleValidSubmit, handleInvalidSubmit)}
              noValidate
              className="flex flex-col gap-4"
            >
              {materialsUsed && materialsUsed.length > 0 && (
                <>
                  <p className="font-medium">Used on this visit</p>
                  <p className="text-muted-foreground">
                    Change an amount, or enter 0 to remove the material.
                  </p>

                  <CardGrid columns={3}>
                    {materialsUsed.map((material) => (
                      <JobMaterialCard
                        key={material.materialId}
                        control={control}
                        materialId={material.materialId}
                        title={material.title}
                        unit={material.unit}
                        inVan={inVan[material.materialId]}
                        recorded={material}
                        isDisabled={!canRecord || isSaving}
                        error={errors.used?.[material.materialId]?.message}
                      />
                    ))}
                  </CardGrid>

                  <p className="font-medium">Other material in the van</p>
                </>
              )}

              {otherStocks.length === 0 && (
                <p className="text-muted-foreground">
                  {search
                    ? "No other materials match your search"
                    : "No other stock to show"}
                </p>
              )}

              <CardGrid
                columns={3}
                className={isLoadingPage ? "opacity-50" : ""}
              >
                {otherStocks.map(
                  ({ _id, materialDetails, quantity, updatedAt }) =>
                    materialDetails && (
                      <JobMaterialCard
                        key={_id}
                        control={control}
                        materialId={materialDetails._id}
                        title={materialDetails.title}
                        unit={materialDetails.unit}
                        inVan={quantity}
                        lastChangedAt={updatedAt}
                        isDisabled={!canRecord || isSaving}
                        error={errors.used?.[materialDetails._id]?.message}
                      />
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
                {hasRecorded ? "Save changes" : "Submit"}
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
