// IMPORTS
import { CloudOff, FilePlus2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { VARIATIONS_PER_PAGE } from "@/constants/jobVisit";
import { useGetJobVisitVariations } from "@/hooks/useJobVisitHook";
import type { JobVisitVariation } from "@/response-types/jobVisitResponseType";
import type { VisitVariationsProps } from "@/types/planner";

import RejectVariationDialog from "./RejectVariationDialog";
import VariationPdfActions from "./VariationPdfActions";
import VariationListItem from "./VariationListItem";

// The variations of one visit, newest first: the list on the left, the chosen one on the right
// CMP
const VisitVariations = ({ visitId }: VisitVariationsProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<JobVisitVariation | null>(null);
  const { data, isPending, isPlaceholderData, refetch } =
    useGetJobVisitVariations(visitId, { page, limit: VARIATIONS_PER_PAGE });
  const variations = data?.data.variations;
  const pageCount = data?.data.pagination.totalPages ?? 1;
  // NOTE: with nothing chosen, or after a page change, the first one shows
  const selected =
    variations?.find(({ _id }) => _id === selectedId) ?? variations?.[0];
  // NOTE: the server rejects a variation, and saves its PDF, only while it is not approved or rejected
  const isUndecided =
    selected?.status === "draft" || selected?.status === "submittedInConnect";

  // FUNCTIONS
  // The PDF link expires after 5 minutes, so the list is read again for a new one
  const getPdfUrl = async (variationId: string) => {
    const { data: fresh, isError } = await refetch();

    if (isError) return null;

    return (
      fresh?.data.variations.find(({ _id }) => _id === variationId)?.pdf ?? null
    );
  };

  const renderVariations = () => {
    if (isPending) return <AppLoader />;

    if (!variations) {
      return (
        <EmptyState
          icon={CloudOff}
          title="The variations could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      );
    }

    if (!selected) {
      return (
        <EmptyState
          icon={FilePlus2}
          title="No variations yet"
          description="No extra work has been submitted on this visit."
        />
      );
    }

    return (
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-3">
          {variations.map((variation) => (
            <VariationListItem
              key={variation._id}
              variation={variation}
              isSelected={variation._id === selected._id}
              onSelect={setSelectedId}
            />
          ))}
          {pageCount > 1 && (
            <AppPagination
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              isDisabled={isPlaceholderData}
            />
          )}
        </div>
        <VisitVariationCard
          key={selected._id}
          variation={selected}
          onReject={isUndecided ? setRejecting : undefined}
          actions={
            (isUndecided || selected.pdf) && (
              <VariationPdfActions
                visitId={visitId}
                variation={selected}
                canGenerate={isUndecided}
                getPdfUrl={getPdfUrl}
              />
            )
          }
        />
      </div>
    );
  };

  // JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading="Variations"
        pageDescription="Extra work found on site during this visit."
      />

      {renderVariations()}

      {rejecting && (
        <RejectVariationDialog
          visitId={visitId}
          variation={rejecting}
          onClose={() => setRejecting(null)}
        />
      )}
    </PageFlexCol>
  );
};

export default VisitVariations;
