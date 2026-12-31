// IMPORTS
import GangRoster from "@/components/common/GangRoster";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import type { VisitGangDetailsProps } from "@/types/planner";
import { getVisitGangItems } from "@/utils/jobVisitDetails";

// The gang of a visit, with its people as they were when the visit was created
// CMP
const VisitGangDetails = ({
  gangDetails,
  gangSnapshot,
}: VisitGangDetailsProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-3">
      <KeyValueBoxes
        items={[
          ...getVisitGangItems({ gangDetails }),
          ...(gangSnapshot
            ? [
                { label: "People", value: gangSnapshot.totalMembers },
                {
                  label: "Understaffed",
                  value: gangSnapshot.isUnderstaffed ? "Yes" : "No",
                },
              ]
            : []),
        ]}
      />
      {gangSnapshot && (
        <>
          <p className="text-muted-foreground">
            The gang as it was when the visit was created.
          </p>
          <GangRoster
            leader={gangSnapshot.gangLeader}
            members={gangSnapshot.gangMembers}
            showsCoverDetails
          />
        </>
      )}
    </div>
  );
};

export default VisitGangDetails;
