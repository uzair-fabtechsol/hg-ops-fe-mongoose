// IMPORTS
import { Download } from "lucide-react";
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { CIS_WEEKS } from "@/dummy-data/accounts/cisWeeks";
import { getPayRows } from "@/utils/accounts";
import { downloadTextFile } from "@/utils/file";

import PayWorkersWeekPanel from "./PayWorkersWeekPanel";

// TYPES
type NamesByWeek = Record<string, Set<string>>;

type PayWorkersTabProps = {
  // Names of the operatives whose CIS was applied, for each week
  applied: NamesByWeek;
  // Names of the people marked as paid, for each week
  paid: NamesByWeek;
  onTogglePaid: (weekEnding: string, name: string, isPaid: boolean) => void;
};

// CMP CMP CMP
const PayWorkersTab = ({ applied, paid, onTogglePaid }: PayWorkersTabProps) => {
  // VARS
  const [selectedWeek, setSelectedWeek] = useState(CIS_WEEKS[0].weekEnding);

  // FUNCTIONS
  const handleDownloadCsv = () => {
    const week = CIS_WEEKS.find(
      ({ weekEnding }) => weekEnding === selectedWeek,
    );
    if (!week) return;

    const rows = getPayRows(week, applied[selectedWeek] ?? new Set())
      .filter(({ isCisApplied }) => isCisApplied)
      .map(({ name, gang, gross, cis, net }) =>
        [name, gang, gross.toFixed(2), cis.toFixed(2), net.toFixed(2)].join(
          ",",
        ),
      );

    downloadTextFile(
      `payments-we-${selectedWeek.replace(/ /g, "-")}.csv`,
      `Name,Gang,Gross,CIS,Net\n${rows.join("\n")}\n`,
      "text/csv",
    );
    toast.add({ type: "success", title: "Payment list downloaded" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Payment list"
        pageDescription="Net amounts after CIS. Payment itself happens outside HG-Ops."
        pageHeaderRightSection={
          <Button
            variant="outline"
            leftIcon={<Download />}
            onClick={handleDownloadCsv}
          >
            Download CSV
          </Button>
        }
      />

      <Tabs value={selectedWeek} onValueChange={setSelectedWeek}>
        <TabsList>
          {CIS_WEEKS.map(({ weekEnding }) => (
            <TabsTrigger key={weekEnding} value={weekEnding}>
              Week ending {weekEnding}
            </TabsTrigger>
          ))}
        </TabsList>

        {CIS_WEEKS.map((week) => (
          <TabsContent key={week.weekEnding} value={week.weekEnding}>
            <PayWorkersWeekPanel
              rows={getPayRows(week, applied[week.weekEnding] ?? new Set())}
              paidNames={paid[week.weekEnding] ?? new Set()}
              onTogglePaid={(name, isPaid) =>
                onTogglePaid(week.weekEnding, name, isPaid)
              }
            />
          </TabsContent>
        ))}
      </Tabs>
    </PageFlexCol>
  );
};

export default PayWorkersTab;
