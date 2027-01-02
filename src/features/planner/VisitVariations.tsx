// IMPORTS
import { CalendarPlus, CloudOff, FilePlus2, Send } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { VARIATIONS_PER_PAGE } from "@/constants/jobVisit";
import {
  useGetJobVisitDetails,
  useGetJobVisitVariations,
  useSubmitJobVisitVariationInConnect,
  useUpdateJobVisitVariationRequiresNewVisit,
} from "@/hooks/useJobVisitHook";
import type { JobVisitVariation } from "@/response-types/jobVisitResponseType";
import type {
  JobPageState,
  VariationNewVisitChoice,
  VisitVariationsProps,
} from "@/types/planner";

import ApproveVariationDialog from "./ApproveVariationDialog";
import RejectVariationDialog from "./RejectVariationDialog";
import VariationPdfActions from "./VariationPdfActions";
import VariationPriceDialog from "./VariationPriceDialog";
import VariationProgress from "./VariationProgress";
import VariationListItem from "./VariationListItem";

// The variations of one visit, newest first: the list on the left, the chosen one on the right
// CMP
const VisitVariations = ({ visitId }: VisitVariationsProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<JobVisitVariation | null>(null);
  const [approving, setApproving] = useState<JobVisitVariation | null>(null);
  const [submitting, setSubmitting] = useState<JobVisitVariation | null>(null);
  const [pricing, setPricing] = useState<JobVisitVariation | null>(null);
  const [choice, setChoice] = useState<VariationNewVisitChoice | null>(null);
  const { mutate: saveChoice, isPending: isSavingChoice } =
    useUpdateJobVisitVariationRequiresNewVisit();
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  const visitStatus = visit?.status;
  const navigate = useNavigate();
  const { mutate: submitInConnect, isPending: isSubmitting } =
    useSubmitJobVisitVariationInConnect();
  const { data, isPending, isPlaceholderData, refetch } =
    useGetJobVisitVariations(visitId, { page, limit: VARIATIONS_PER_PAGE });
  const variations = data?.data.variations;
  const pageCount = data?.data.pagination.totalPages ?? 1;
  // NOTE: with nothing chosen, or after a page change, the first one shows
  const selected =
    variations?.find(({ _id }) => _id === selectedId) ?? variations?.[0];
  // NOTE: the order is price, PDF, submit in Connect, approve. The PDF and the submission are only for a draft. A draft or a submitted variation can be rejected
  const isDraft = selected?.status === "draft";
  const isSubmitted = selected?.status === "submittedInConnect";
  const hasPrice = typeof selected?.totalPriceInPence === "number";
  // NOTE: the price is fixed once sent to the client. One submitted without a price still needs it, to be approved
  const canSetPrice = isDraft || (isSubmitted && !hasPrice);
  const isApproved = selected?.status === "approved";
  // NOTE: the server accepts "done in this visit" only while the visit can still be worked on
  const isVisitOpen = visitStatus === "planned" || visitStatus === "ongoing";

  // FUNCTIONS
  // The PDF link expires after 5 minutes, so the list is read again for a new one
  const getPdfUrl = async (variationId: string) => {
    const { data: fresh, isError } = await refetch();

    if (isError) return null;

    return (
      fresh?.data.variations.find(({ _id }) => _id === variationId)?.pdf ?? null
    );
  };

  const handleSubmitInConnect = () => {
    if (!submitting) return;

    submitInConnect(
      { jobVisitId: visitId, variationId: submitting._id },
      { onSuccess: () => setSubmitting(null) },
    );
  };

  const chooseNewVisit = (
    { _id }: JobVisitVariation,
    requiresNewVisit: boolean,
  ) => setChoice({ variationId: _id, requiresNewVisit });

  const handleSaveChoice = () => {
    if (!choice) return;

    const jobId = visit?.jobDetails?._id;
    const title = variations?.find(
      ({ _id }) => _id === choice.variationId,
    )?.title;

    saveChoice(
      { jobVisitId: visitId, ...choice },
      {
        onSuccess: () => {
          setChoice(null);
          if (!choice.requiresNewVisit || !jobId) return;

          // On to the job, to create that visit
          const state: JobPageState = {
            newVisitVariation: {
              value: choice.variationId,
              label: title ?? "Chosen variation",
            },
          };
          navigate(`/planner/jobs/${jobId}`, { state });
        },
      },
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
          onSetPrice={canSetPrice ? setPricing : undefined}
          onSubmitInConnect={
            isDraft && hasPrice && selected.pdf ? setSubmitting : undefined
          }
          onApprove={isSubmitted && hasPrice ? setApproving : undefined}
          onReject={isDraft || isSubmitted ? setRejecting : undefined}
          onNeedsNewVisit={
            isApproved && selected.requiresNewVisit !== true
              ? (variation) => chooseNewVisit(variation, true)
              : undefined
          }
          onDoneInVisit={
            isApproved && isVisitOpen && selected.requiresNewVisit !== false
              ? (variation) => chooseNewVisit(variation, false)
              : undefined
          }
          progress={
            selected.status !== "rejected" && (
              <VariationProgress variation={selected} />
            )
          }
          actions={
            (isDraft || selected.pdf) && (
              <VariationPdfActions
                visitId={visitId}
                variation={selected}
                canGenerate={isDraft && hasPrice}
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

      <ConfirmDialog
        open={submitting !== null}
        title="Submit in Connect"
        description="This cannot be undone."
        message="Send the PDF to the client in Connect yourself first: nothing is sent from here. Afterwards the variation and its PDF cannot be changed or deleted."
        confirmLabel="Mark as submitted"
        variant="warning"
        icon={Send}
        onConfirm={handleSubmitInConnect}
        onClose={() => setSubmitting(null)}
        isPending={isSubmitting}
      />
      <ConfirmDialog
        open={choice !== null}
        title={
          choice?.requiresNewVisit ? "Needs a new visit" : "Done in this visit"
        }
        description="For the approved extra work."
        message={
          choice?.requiresNewVisit
            ? "You then create the new visit on the job page. Once this visit is no longer planned or ongoing, you cannot change this back."
            : "The work is done in this visit, and its price counts in the visit's variation value."
        }
        confirmLabel="Confirm"
        variant="info"
        icon={CalendarPlus}
        onConfirm={handleSaveChoice}
        onClose={() => setChoice(null)}
        isPending={isSavingChoice}
      />
      {pricing && (
        <VariationPriceDialog
          visitId={visitId}
          variation={pricing}
          onClose={() => setPricing(null)}
        />
      )}
      {approving && (
        <ApproveVariationDialog
          visitId={visitId}
          variation={approving}
          onClose={() => setApproving(null)}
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
