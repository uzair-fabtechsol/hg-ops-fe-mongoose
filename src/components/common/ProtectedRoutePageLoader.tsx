// IMPORTS
import { Spinner } from "@/components/ui/spinner";

// A spinner in the middle of the screen, shown while a whole page is waiting
// CMP
const ProtectedRoutePageLoader = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner className="size-6 text-muted-foreground" />
    </div>
  );
};

export default ProtectedRoutePageLoader;
