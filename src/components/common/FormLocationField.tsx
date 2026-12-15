// IMPORTS
import { lazy, Suspense } from "react";
import { useController, type FieldValues, type Path } from "react-hook-form";

import FormFieldLayout from "@/components/common/FormFieldLayout";
import { Skeleton } from "@/components/ui/skeleton";
import type { JobLocation } from "@/response-types/jobResponseType";
import type { FormLocationFieldProps } from "@/types/ui";

// CMP
const LocationMapCanvas = lazy(
  () => import("@/components/common/LocationMapCanvas"),
);

// Map picker connected to a form's location field
// CMP
const FormLocationField = <
  Values extends FieldValues & { location: JobLocation | null },
  Output,
>({
  control,
  label,
  error,
  fieldClassName,
  mapHeightClassName = "h-140",
}: FormLocationFieldProps<Values, Output>) => {
  // VARS
  const { field } = useController<Values, "location" & Path<Values>, Output>({
    control,
    name: "location" as "location" & Path<Values>,
  });

  // FUNCTIONS

  // JSX
  return (
    <FormFieldLayout label={label} error={error} className={fieldClassName}>
      <Suspense
        fallback={
          <div aria-busy="true" className="space-y-2">
            <Skeleton className={`${mapHeightClassName} w-full rounded-sm`} />
            <p className="text-sm text-muted-foreground">Loading map...</p>
          </div>
        }
      >
        <LocationMapCanvas
          location={field.value}
          onLocationSelect={field.onChange}
          mapHeightClassName={mapHeightClassName}
          containerRef={field.ref}
        />
      </Suspense>
    </FormFieldLayout>
  );
};

export default FormLocationField;
