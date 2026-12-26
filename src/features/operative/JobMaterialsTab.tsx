// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Package, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import CardGrid from "@/components/common/CardGrid";
import FormError from "@/components/common/FormError";
import FormInputField from "@/components/common/FormInputField";
import PageFlexCol from "@/components/common/PageFlexCol";
import StatCard from "@/components/common/StatCard";
import {
  JOB_VAN_STOCKS_PER_PAGE,
  getMaterialsUsedSchema,
} from "@/constants/stock";
import { useGetVanStocks } from "@/hooks/useVanStockHook";
import type { MaterialsUsedValues } from "@/types/operative";
import type { StatusBadgeItem } from "@/types/ui";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// HELPER FUNCTIONS
// Only a count that needs attention has a badge
const getStockBadges = (quantity: number): StatusBadgeItem[] | undefined => {
  if (quantity < 0) return [{ label: "Below zero", tone: "danger" }];
  if (quantity === 0) return [{ label: "None left", tone: "warning" }];
};

// The material in the van of the gang the leader leads, one card for each, with the amount the leader used
// NOTE: the amounts are only logged, as there is no API to save them yet
// CMP
const JobMaterialsTab = () => {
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
  // The van is known only from its stock rows
  const van = vanStocks[0]?.vanDetails;

  // The count of every material seen so far, as an amount can be on a card that is no longer on the screen
  const [inVan, setInVan] = useState<Record<string, number>>({});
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
    setError,
    formState: { errors },
  } = useForm<MaterialsUsedValues>({
    resolver: zodResolver(getMaterialsUsedSchema(inVan)),
    // An amount that is too high is shown while it is typed
    mode: "onChange",
    defaultValues: { used: {} },
  });

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // TODO: save the amounts through the API once the backend is available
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

    console.log(materials);
  };

  // A wrong amount can be on a card that is not on the screen
  const handleInvalidSubmit = () => {
    setError("root", {
      message: "Check the amounts entered, including on other pages",
    });
  };

  // JSX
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

        <AppSearchBar
          placeholder="Search materials"
          onChange={handleSearchChange}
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
                          // Typing replaces the amount instead of adding to it
                          onFocus={(event) => event.target.select()}
                          error={errors.used?.[materialDetails._id]?.message}
                        />
                      )}
                    </StatCard>
                  ),
                )}
              </CardGrid>

              <FormError message={errors.root?.message} />

              <AppButton
                type="submit"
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
