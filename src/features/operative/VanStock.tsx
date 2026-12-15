// IMPORTS
import { Check, TriangleAlert } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/toast";
import {
  LAST_CHECKED,
  VAN_NAME,
  VAN_STOCK_LINES,
} from "@/dummy-data/operative/vanStock";
import type { VanStockLine } from "@/types/operative";
import type { AppTableColumn } from "@/types/ui";

// CMP CMP CMP
const VanStock = () => {
  // VARS
  const [lines, setLines] = useState(VAN_STOCK_LINES);

  // FUNCTIONS
  // TODO: save the stock changes through the API once the backend is available
  const handleChange = (item: string, change: number) => {
    setLines((current) =>
      current.map((line) =>
        line.item === item
          ? { ...line, inVan: Math.max(0, line.inVan + change) }
          : line,
      ),
    );
    toast.add({ type: "success", title: "Saved on tablet" });
  };

  const handleSubmitCheck = () => {
    toast.add({ type: "success", title: "Stock check saved" });
  };

  const columns: AppTableColumn<VanStockLine>[] = [
    { key: "item", label: "Item" },
    {
      key: "inVan",
      label: "In van",
      align: "right",
      render: ({ inVan }) => <b>{inVan}</b>,
    },
    {
      key: "level",
      label: "Level",
      render: ({ level, tone }) => (
        <Progress value={level} tone={tone} className="w-32" />
      ),
    },
    {
      key: "actions",
      label: "Take / return",
      render: ({ item }) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleChange(item, -1)}>
            Take 1
          </Button>
          <Button variant="outline" onClick={() => handleChange(item, 1)}>
            Return 1
          </Button>
        </div>
      ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Van stock"
        pageDescription={`${VAN_NAME} · last checked ${LAST_CHECKED}`}
        pageHeaderRightSection={
          <Button leftIcon={<Check />} onClick={handleSubmitCheck}>
            Submit stock check
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <SectionCard title={`${VAN_NAME} stock`} icon={Check}>
          <AppTable columns={columns} data={lines} />
        </SectionCard>

        <Alert variant="warning">
          <TriangleAlert />
          <AlertDescription>
            Mortar and ridge tiles are low. Tell your Operative Leader so the
            planner can restock.
          </AlertDescription>
        </Alert>

        <p className="text-muted-foreground">
          Quantities only, no stock values.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default VanStock;
