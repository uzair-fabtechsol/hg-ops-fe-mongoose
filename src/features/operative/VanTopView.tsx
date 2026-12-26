// IMPORTS
import AppLoader from "@/components/common/AppLoader";
import { VAN_CRATES_PER_PAGE } from "@/constants/stock";
import { cn } from "@/lib/utils";
import type { VanTopViewProps } from "@/types/operative";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// The van seen from above, front at the top, with each material as a crate in the cargo bay
// NOTE: the cab is 80% as wide as its drawing, so the body below it is padded by 10% on each side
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
    <div className="mx-auto w-full max-w-xl">
      {/* DIVIDER Cab */}
      <svg aria-hidden="true" viewBox="0 0 400 230" className="block w-full">
        {/* Front wheels */}
        <rect
          x="24"
          y="78"
          width="30"
          height="72"
          rx="10"
          className="fill-foreground/40"
        />
        <rect
          x="346"
          y="78"
          width="30"
          height="72"
          rx="10"
          className="fill-foreground/40"
        />
        {/* Mirrors */}
        <path
          d="M44 166 12 158Q4 156 4 164v22q0 7 8 7l32-9Z"
          className="fill-primary-dark"
        />
        <path
          d="m356 166 32-8q8-2 8 6v22q0 7-8 7l-32-9Z"
          className="fill-primary-dark"
        />
        {/* Body with its narrower, rounded nose */}
        <path
          d="M40 230V118C40 92 46 74 54 58 66 28 88 14 126 9q74-12 148 0c38 5 60 19 72 49 8 16 14 34 14 60v112Z"
          className="fill-primary"
        />
        {/* Front bumper and grille */}
        <path
          d="M92 22q108-24 216 0"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          className="stroke-primary-dark"
        />
        <path
          d="M160 26h80M166 36h68"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-primary-dark"
        />
        {/* Headlights */}
        <path
          d="M62 56q8-24 34-33l8 14q-22 8-30 27Z"
          className="fill-primary-foreground"
        />
        <path
          d="M338 56q-8-24-34-33l-8 14q22 8 30 27Z"
          className="fill-primary-foreground"
        />
        {/* Bonnet creases */}
        <path
          d="M112 44 88 104M288 44l24 60"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-primary-dark"
        />
        {/* Windscreen and wipers */}
        <path
          d="M66 112q134-34 268 0l-14 54q-120-20-240 0Z"
          strokeWidth="5"
          className="fill-background stroke-primary-dark"
        />
        <path
          d="m116 148 62-30m34 26 62-28"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-muted-foreground"
        />
        {/* Side windows */}
        <path d="m47 122 12 46v50H47Z" className="fill-background" />
        <path d="m353 122-12 46v50h12Z" className="fill-background" />
        {/* Cab roof */}
        <rect
          x="72"
          y="176"
          width="256"
          height="44"
          rx="14"
          className="fill-primary-light/35"
        />
      </svg>

      {/* DIVIDER Cargo box */}
      <div className="relative px-[10%]">
        {/* Rear wheels */}
        <div
          aria-hidden="true"
          className="absolute bottom-8 left-[6%] h-20 w-[7.5%] rounded-lg bg-foreground/40"
        />
        <div
          aria-hidden="true"
          className="absolute right-[6%] bottom-8 h-20 w-[7.5%] rounded-lg bg-foreground/40"
        />

        <div className="relative border-t-4 border-primary-dark bg-primary px-3 py-3">
          <div className="rounded-lg bg-background p-3">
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
                    "grid grid-cols-2 gap-3 sm:grid-cols-3",
                    isLoadingPage && "opacity-50",
                  )}
                >
                  {vanStocks.map(
                    ({ _id, materialDetails, quantity, updatedAt }) => (
                      <li
                        key={_id}
                        className={cn(
                          "flex min-h-28 flex-col justify-between gap-2 rounded-lg border-2 border-primary/30 bg-primary/10 p-3",
                          // The count can be below zero, which needs attention
                          quantity < 0 && "border-destructive",
                        )}
                      >
                        <span className="line-clamp-3 font-medium wrap-break-word">
                          {materialDetails?.title ?? "—"}
                        </span>
                        <span>
                          <b
                            className={cn(
                              "text-2xl text-primary-light",
                              quantity < 0 && "text-destructive",
                            )}
                          >
                            {formatQuantity(quantity)}
                          </b>{" "}
                          {materialDetails &&
                            getUnitLabel(materialDetails.unit)}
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
                      className="min-h-28 rounded-lg border-2 border-dashed border-primary/25"
                    />
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* DIVIDER Rear doors, lights and number plate */}
        <div className="relative rounded-b-2xl bg-primary px-3 pb-2">
          <div aria-hidden="true" className="flex gap-1">
            <div className="h-4 flex-1 rounded-sm bg-primary-dark" />
            <div className="h-4 flex-1 rounded-sm bg-primary-dark" />
          </div>
          <div className="mt-2 flex min-h-6 items-center justify-between gap-2">
            <span
              aria-hidden="true"
              className="h-3 w-10 rounded-full bg-primary-foreground/80"
            />
            {registrationNumber && (
              <span className="rounded-sm bg-primary-foreground px-3 py-0.5 text-xs font-bold tracking-wider text-primary-dark">
                {registrationNumber}
              </span>
            )}
            <span
              aria-hidden="true"
              className="h-3 w-10 rounded-full bg-primary-foreground/80"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VanTopView;
