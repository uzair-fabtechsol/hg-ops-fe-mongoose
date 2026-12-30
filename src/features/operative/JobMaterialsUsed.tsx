// IMPORTS
import { PackageCheck } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import StatCard from "@/components/common/StatCard";
import type { JobMaterialsUsedProps } from "@/types/operative";
import { formatDateTime, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// The material recorded for a visit that is no longer ongoing, as it was at the time
// CMP
const JobMaterialsUsed = ({ materialsUsed }: JobMaterialsUsedProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol>
      <div className="flex flex-col gap-4">
        <AppAlert
          variant="success"
          title="The material used has been recorded for this visit"
          description="It can be changed only while the visit is ongoing. Ask an administrator if a van count is wrong."
        />

        <CardGrid columns={3}>
          {materialsUsed.map(
            ({
              materialId,
              title,
              unit,
              amountUsed,
              recordedAt,
              recordedByUserDetails,
            }) => (
              <StatCard
                key={materialId}
                label={title}
                value={formatQuantity(amountUsed)}
                icon={PackageCheck}
                description={`Unit: ${getUnitLabel(unit)}`}
                details={[
                  {
                    label: "Recorded by",
                    value: recordedByUserDetails?.fullName ?? "—",
                  },
                  { label: "Recorded", value: formatDateTime(recordedAt) },
                ]}
              />
            ),
          )}
        </CardGrid>
      </div>
    </PageFlexCol>
  );
};

export default JobMaterialsUsed;
