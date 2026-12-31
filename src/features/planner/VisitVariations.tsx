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

// The variations of one visit, newest first, page by page
// CMP
const VisitVariations = ({ visitId }: VisitVariationsProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState<JobVisitVariation | null>(null);
  const { data, isPending, isPlaceholderData, refetch } =
    useGetJobVisitVariations(visitId, { page, limit: VARIATIONS_PER_PAGE });
  const variations = data?.data.variations;
  const pageCount = data?.data.pagination.totalPages ?? 1;

  // FUNCTIONS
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

    if (variations.length === 0) {
      return (
        <EmptyState
          icon={FilePlus2}
          title="No variations yet"
          description="No extra work has been submitted on this visit."
        />
      );
    }

    return variations.map((variation) => (
      <VisitVariationCard
        key={variation._id}
        variation={variation}
        // NOTE: the server rejects only a variation that is not approved or rejected yet
        onReject={
          variation.status === "draft" ||
          variation.status === "submittedInConnect"
            ? setRejecting
            : undefined
        }
      />
    ));
  };

  // JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading="Variations"
        pageDescription="Extra work found on site during this visit."
      />

      {renderVariations()}

      {pageCount > 1 && (
        <AppPagination
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          isDisabled={isPlaceholderData}
        />
      )}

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
