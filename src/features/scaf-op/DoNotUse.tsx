// IMPORTS
import { ArrowLeft, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SCAF_OP_DO_NOT_USE } from "@/dummy-data/scaf-op/jobs";

// Full-screen warning that a scaffold must not be used until the Controller clears it
// CMP CMP CMP
const DoNotUse = () => {
  // VARS
  const { id, site, setAt, reason } = SCAF_OP_DO_NOT_USE;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-lg bg-destructive px-6 py-12 text-center text-white"
      >
        <TriangleAlert className="size-16" />
        <h1 className="text-5xl font-extrabold tracking-tight">DO NOT USE</h1>
        <p className="max-w-md text-lg">
          Scaffold {id} must not be climbed, loaded or worked on until the
          Controller clears it.
        </p>
        <p className="opacity-90">
          {id} · {site} · {setAt}
          <br />
          Reason: {reason}
        </p>
        <Button to="/scaf-op/jobs" variant="secondary" leftIcon={<ArrowLeft />}>
          I have read this
        </Button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Only the Controller can clear a Do Not Use. Sample data for design
        review.
      </p>
    </div>
  );
};

export default DoNotUse;
