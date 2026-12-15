// IMPORTS
import { Link } from "lucide-react";
import { useEffect, useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import type {
  MaterialRequest,
  MaterialRequestValues,
  UsedMaterial,
} from "@/types/operative";

import MaterialsRequestPane from "./MaterialsRequestPane";
import MaterialsUsedPane from "./MaterialsUsedPane";
import { getCurrentTime } from "@/utils/date";

// TYPES
type JobMaterialsTabProps = {
  jobRef: string;
  // Tells the page how many lines are used, for example to check them before the job ends
  onUsedCountChange?: (count: number) => void;
};

// CMP CMP CMP
const JobMaterialsTab = ({
  jobRef,
  onUsedCountChange,
}: JobMaterialsTabProps) => {
  // VARS
  const [view, setView] = useState("use");
  const [used, setUsed] = useState<UsedMaterial[]>([]);
  const [requests, setRequests] = useState<MaterialRequest[]>([]);

  const usedCount = used.length;

  useEffect(() => {
    onUsedCountChange?.(usedCount);
  }, [usedCount, onUsedCountChange]);

  // FUNCTIONS
  // TODO: save the materials through the API once the backend is available
  const handleAdd = (items: { item: string; quantity: number }[]) => {
    setUsed((current) => [
      ...items.map(({ item, quantity }) => ({
        id: crypto.randomUUID(),
        item,
        quantity,
        time: getCurrentTime(),
      })),
      ...current,
    ]);
  };

  // TODO: send the request to the planners through the API once the backend is available
  const handleSend = ({
    item,
    quantity,
    urgency,
    deliverTo,
    note,
  }: MaterialRequestValues) => {
    setRequests((current) => [
      {
        id: crypto.randomUUID(),
        item: item.trim(),
        quantity: Number(quantity),
        urgency,
        deliverTo,
        note: note.trim(),
        time: getCurrentTime(),
      },
      ...current,
    ]);
    toast.add({
      type: "success",
      title: "Request sent. Planners notified.",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <Alert variant="info">
        <Link />
        <AlertDescription>
          Recorded against <b>{jobRef}</b> (original Connect reference). Van
          stock used is taken off the van, so it is never charged to two jobs.
        </AlertDescription>
      </Alert>

      <Tabs value={view} onValueChange={setView} className="gap-6">
        <TabsList>
          <TabsTrigger value="use">Used on this job</TabsTrigger>
          <TabsTrigger value="request">Request materials</TabsTrigger>
        </TabsList>

        <TabsContent value="use" keepMounted>
          <MaterialsUsedPane jobRef={jobRef} used={used} onAdd={handleAdd} />
        </TabsContent>
        <TabsContent value="request" keepMounted>
          <MaterialsRequestPane requests={requests} onSend={handleSend} />
        </TabsContent>
      </Tabs>
    </PageFlexCol>
  );
};

export default JobMaterialsTab;
