// IMPORTS
import { lazy, Suspense } from "react";

import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import { Skeleton } from "@/components/ui/skeleton";
import type { JobLocationDetailsProps } from "@/types/planner";

// CMP
const LocationMapCanvas = lazy(
  () => import("@/components/common/LocationMapCanvas"),
);

// CMP
const JobLocationDetails = ({ location }: JobLocationDetailsProps) => {
  // VARS
  const coordinates = [
    { label: "Latitude", value: location.lat.toFixed(6) },
    { label: "Longitude", value: location.lng.toFixed(6) },
  ];

  // FUNCTIONS

  // JSX
  return (
    <div className="space-y-4">
      <KeyValueBoxes items={coordinates} />
      <Suspense
        fallback={
          <div aria-busy="true" className="space-y-2">
            <Skeleton className="h-140 w-full rounded-sm" />
            <p className="text-sm text-muted-foreground">Loading map...</p>
          </div>
        }
      >
        <LocationMapCanvas location={location} showCoordinates={false} />
      </Suspense>
    </div>
  );
};

export default JobLocationDetails;
