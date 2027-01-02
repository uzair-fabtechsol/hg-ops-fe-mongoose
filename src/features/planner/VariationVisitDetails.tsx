// IMPORTS
import { FilePlus2 } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppLoader from "@/components/common/AppLoader";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { useGetAllJobVisitVariations } from "@/hooks/useJobVisitHook";
import type { VariationVisitDetailsProps } from "@/types/planner";
import { formatUtcDate } from "@/utils/format";

import VariationPdfActions from "./VariationPdfActions";

// Says that the visit is for a variation, with everything about that variation
// CMP
const VariationVisitDetails = ({ variationId }: VariationVisitDetailsProps) => {
  // VARS
  const { data, isPending, refetch } = useGetAllJobVisitVariations({
    variationId,
  });
  const variation = data?.data.variations[0];
  // NOTE: the visit the variation was found on, null when it no longer exists
  const foundOn = variation?.visitDetails;

  // FUNCTIONS
  // The PDF link expires after 5 minutes, so the variation is read again for a new one
  const getPdfUrl = async () => {
    const { data: fresh, isError } = await refetch();

    if (isError) return null;

    return fresh?.data.variations[0]?.pdf ?? null;
  };

  const renderVariation = () => {
    if (isPending) return <AppLoader />;

    if (!variation) {
      return (
        <AppAlert variant="danger" title="The variation could not be loaded" />
      );
    }

    return (
      <VisitVariationCard
        variation={variation}
        actions={
          variation.pdf && (
            <VariationPdfActions
              visitId={foundOn?._id ?? ""}
              variation={variation}
              canGenerate={false}
              getPdfUrl={getPdfUrl}
            />
          )
        }
      />
    );
  };

  // JSX
  return (
    <>
      <AppAlert
        variant="warning"
        icon={FilePlus2}
        title="This is a variation visit"
        description={
          foundOn
            ? `It does the extra work below, found on visit ${foundOn.code} (${formatUtcDate(foundOn.visitDate)}).`
            : "It does the extra work of an approved variation."
        }
      />
      {renderVariation()}
    </>
  );
};

export default VariationVisitDetails;
