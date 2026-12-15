// IMPORTS
import { Spinner } from "@/components/ui/spinner";

// A full-page transparent overlay with a centred spinner
// CMP
const AppPageLoader = () => {
  // JSX
  return (
    <div className="flex h-full w-full items-center justify-center bg-background">
      <Spinner className="size-6 text-primary" />
    </div>
  );
};

export default AppPageLoader;
