// IMPORTS
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { AppLoaderProps } from "@/types/ui";

// A centred spinner in the primary colour, shown while a part of a screen is waiting
// CMP
const AppLoader = ({ className }: AppLoaderProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <div
      className={cn("flex w-full items-center justify-center py-10", className)}
    >
      <Spinner className="size-6 text-primary" />
    </div>
  );
};

export default AppLoader;
