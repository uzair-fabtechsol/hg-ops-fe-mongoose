// IMPORTS
import AppLoader from "@/components/common/AppLoader";
import { VAN_CRATES_PER_PAGE } from "@/constants/stock";
import { cn } from "@/lib/utils";
import type { VanTopViewProps } from "@/types/operative";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// CONSTANTS
// Two wheels on each side. The van points up on a narrow screen and left on a wide one.
const WHEEL_CLASSES = [
  "top-14 left-0 md:top-0 md:left-14",
  "top-14 right-0 md:top-auto md:right-auto md:bottom-0 md:left-14",
  "bottom-12 left-0 md:top-0 md:right-14 md:bottom-auto md:left-auto",
  "right-0 bottom-12 md:right-14 md:bottom-0",
];

// The van seen from above, with each material as a crate in the cargo bay
// CMP
const VanTopView = ({
  vanStocks,
  registrationNumber,
  emptyText,
  isLoading,
  isLoadingPage,
}: VanTopViewProps) => {
  // VARS
  // The free spaces of the bay, so the van keeps its shape when it holds little
  const freeSlots = Math.max(VAN_CRATES_PER_PAGE - vanStocks.length, 0);

  // FUNCTIONS

  // JSX
  return (
    <div className="relative px-2.5 py-0 md:px-0 md:py-2.5">
      {WHEEL_CLASSES.map((position) => (
        <div
          key={position}
          aria-hidden="true"
          className={cn(
            "absolute h-16 w-5 rounded-md bg-foreground/35 md:h-5 md:w-20",
            position,
          )}
        />
      ))}

      <div className="relative flex flex-col gap-2 rounded-t-[4rem] rounded-b-2xl border-4 border-border bg-card p-3 md:flex-row md:rounded-l-[5rem] md:rounded-r-2xl">
        {/* DIVIDER Cab */}
        <div className="flex shrink-0 flex-col items-center gap-3 px-4 pt-3 md:w-40 md:flex-row md:px-0 md:py-3 md:pl-5">
          {/* Windscreen */}
          <div
            aria-hidden="true"
            className="h-10 w-full rounded-t-[2.5rem] border-2 border-info/40 bg-info-soft md:h-full md:min-h-40 md:w-10 md:rounded-l-[2.5rem] md:rounded-r-none"
          />
          <div className="flex flex-1 items-center justify-between gap-6 self-stretch md:flex-col md:justify-center">
            <div
              aria-hidden="true"
              className="size-12 rounded-xl border-2 border-border bg-muted"
            />
            {registrationNumber && (
              <span className="rounded-md border-2 border-border bg-background px-2 py-1 text-center text-xs font-bold tracking-wider">
                {registrationNumber}
              </span>
            )}
            <div
              aria-hidden="true"
              className="size-12 rounded-xl border-2 border-border bg-muted"
            />
          </div>
        </div>

        {/* DIVIDER Cargo bay */}
        <div className="min-w-0 flex-1 rounded-xl border-2 border-dashed border-border bg-background p-3">
          {isLoading ? (
            <AppLoader />
          ) : (
            <>
              {vanStocks.length === 0 && (
                <p className="mb-3 text-center text-muted-foreground">
                  {emptyText}
                </p>
              )}

              <ul
                className={cn(
                  "grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4",
                  isLoadingPage && "opacity-50",
                )}
              >
                {vanStocks.map(
                  ({ _id, materialDetails, quantity, updatedAt }) => (
                    <li
                      key={_id}
                      className={cn(
                        "flex min-h-28 flex-col justify-between gap-2 rounded-lg border-2 border-border bg-muted p-3",
                        // The count can be below zero, which needs attention
                        quantity < 0 && "border-destructive",
                      )}
                    >
                      <span className="line-clamp-2 font-medium wrap-break-word">
                        {materialDetails?.title ?? "—"}
                      </span>
                      <span>
                        <b
                          className={cn(
                            "text-2xl",
                            quantity < 0 && "text-destructive",
                          )}
                        >
                          {formatQuantity(quantity)}
                        </b>{" "}
                        {materialDetails && getUnitLabel(materialDetails.unit)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Changed {formatDate(updatedAt)}
                      </span>
                    </li>
                  ),
                )}

                {Array.from({ length: freeSlots }, (_, index) => (
                  <li
                    key={index}
                    aria-hidden="true"
                    className="min-h-28 rounded-lg border-2 border-dashed border-border/60"
                  />
                ))}
              </ul>
            </>
          )}
        </div>

        {/* DIVIDER Rear doors */}
        <div aria-hidden="true" className="flex gap-1 md:w-3 md:flex-col">
          <div className="h-3 flex-1 rounded-sm bg-muted md:h-auto md:w-3" />
          <div className="h-3 flex-1 rounded-sm bg-muted md:h-auto md:w-3" />
        </div>
      </div>
    </div>
  );
};

export default VanTopView;
