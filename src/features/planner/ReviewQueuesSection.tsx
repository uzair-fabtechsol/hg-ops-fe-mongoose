// IMPORTS
import { Link } from "react-router";

import CardGrid from "@/components/common/CardGrid";
import { Card, CardContent } from "@/components/ui/card";
import { REVIEW_QUEUES } from "@/dummy-data/planner/reviewQueues";

// CMP CMP CMP
const ReviewQueuesSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <CardGrid columns={4}>
      {REVIEW_QUEUES.map(({ label, count, description, to }) => (
        <Link
          key={label}
          to={to}
          className="rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Card className="h-full rounded-lg transition-colors hover:border-primary-light">
            <CardContent className="flex flex-col gap-1">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {label}
              </span>
              <span className="text-3xl font-bold">{count}</span>
              <span>{description}</span>
            </CardContent>
          </Card>
        </Link>
      ))}
    </CardGrid>
  );
};

export default ReviewQueuesSection;
