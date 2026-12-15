// IMPORTS
import { List } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import PageSection from "@/components/common/PageSection";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SCAFFOLDS_TO_ALLOCATE } from "@/dummy-data/controller/scaffoldsToAllocate";
import type { AllocationPriority } from "@/types/controller";

// TYPES
type AllocationFilter = "all" | AllocationPriority;

// CONSTANTS
const FILTERS: { value: AllocationFilter; label: string }[] = [
  { value: "all", label: "All urgent" },
  { value: "emergency", label: "Emergency" },
  { value: "deadline", label: "Deadline" },
];

// HELPER FUNCTIONS
const getRows = (filter: AllocationFilter) =>
  SCAFFOLDS_TO_ALLOCATE.filter(
    ({ priority }) => filter === "all" || priority === filter,
  );

// CMP CMP CMP
const ScaffoldsToAllocateSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="scaffolds-to-allocate"
      title="Scaffolds to allocate"
      description="emergencies and deadlines first, then oldest"
    >
      <SectionCard
        title="Urgent requests"
        icon={List}
        action={
          <Button to="/controller/erections" variant="link">
            Open the full queue (164) →
          </Button>
        }
      >
        <Tabs defaultValue="all">
          <TabsList>
            {FILTERS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label} · {getRows(value).length}
              </TabsTrigger>
            ))}
          </TabsList>

          {FILTERS.map(({ value }) => (
            <TabsContent key={value} value={value}>
              <ItemsList items={getRows(value).map(({ item }) => item)} />
            </TabsContent>
          ))}
        </Tabs>

        <p className="mt-3 text-muted-foreground">
          Only client-approved requests are here. Oldest standard request has
          waited 41 days.
        </p>
      </SectionCard>
    </PageSection>
  );
};

export default ScaffoldsToAllocateSection;
