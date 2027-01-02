// IMPORTS
import { useState } from "react";

import FormSearchSelect from "@/components/common/FormSearchSelect";
import { NO_VARIATION_OPTION, VARIATIONS_PER_PAGE } from "@/constants/jobVisit";
import { useGetAllJobVisitVariations } from "@/hooks/useJobVisitHook";
import type { JobVisitVariationListItem } from "@/response-types/jobVisitResponseType";
import type { JobVisitVariationFieldProps } from "@/types/planner";

// HELPER FUNCTIONS
// NOTE: the API cannot filter by "needs a new visit" and refuses any other variation, so those are marked
const toOption = ({
  _id,
  title,
  visitDetails,
  requiresNewVisit,
}: JobVisitVariationListItem) => ({
  value: _id,
  label: [
    title,
    visitDetails?.code,
    requiresNewVisit !== true && "not marked for a new visit",
  ]
    .filter(Boolean)
    .join(" · "),
});

// The dropdown for the approved variation a new visit is for
// CMP
const JobVisitVariationField = ({
  control,
  jobId,
  initialOption,
  error,
}: JobVisitVariationFieldProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const variations = useGetAllJobVisitVariations({
    jobId,
    status: "approved",
    search: search || undefined,
    page,
    limit: VARIATIONS_PER_PAGE,
  });

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // JSX
  return (
    <FormSearchSelect
      control={control}
      name="variationId"
      label="Variation (optional)"
      placeholder="Choose the variation"
      searchPlaceholder="Search approved variations"
      options={variations.data?.data.variations.map(toOption) ?? []}
      pinnedOption={NO_VARIATION_OPTION}
      initialOptions={initialOption ? [initialOption] : []}
      onSearchChange={handleSearch}
      page={page}
      pageCount={variations.data?.data.pagination.totalPages ?? 1}
      totalCount={variations.data?.data.pagination.totalDocuments ?? 0}
      onPageChange={setPage}
      isLoading={variations.isFetching}
      emptyText={
        variations.isError
          ? "The variations could not be loaded"
          : "No approved variations found"
      }
      error={error}
    />
  );
};

export default JobVisitVariationField;
