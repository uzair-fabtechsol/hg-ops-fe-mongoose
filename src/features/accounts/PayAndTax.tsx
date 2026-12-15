// IMPORTS
import { useState } from "react";

import PageTabs from "@/components/common/PageTabs";
import type { CisWeek } from "@/types/accounts";

import PayWorkersTab from "./PayWorkersTab";
import SupplierRefundsTab from "./SupplierRefundsTab";
import TimesheetTaxTab from "./TimesheetTaxTab";

// TYPES
// Names of the operatives, for each week (the week ending is the key)
type NamesByWeek = Record<string, Set<string>>;

// CMP CMP CMP
const PayAndTax = () => {
  // VARS
  // Shared by the tabs, because a tab is unmounted while another one is open
  const [applied, setApplied] = useState<NamesByWeek>({});
  const [paid, setPaid] = useState<NamesByWeek>({});

  // FUNCTIONS
  // A name applies CIS to that operative, null applies it to all verified ones
  const handleApply = (week: CisWeek, name: string | null) =>
    setApplied((current) => {
      const next = new Set(current[week.weekEnding]);

      week.rows.forEach((row) => {
        if ((name === null && row.status === "Verified") || row.name === name) {
          next.add(row.name);
        }
      });

      return { ...current, [week.weekEnding]: next };
    });

  const handleTogglePaid = (
    weekEnding: string,
    name: string,
    isPaid: boolean,
  ) =>
    setPaid((current) => {
      const next = new Set(current[weekEnding]);

      if (isPaid) next.add(name);
      else next.delete(name);

      return { ...current, [weekEnding]: next };
    });

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "timesheet-tax",
          label: "Timesheet tax",
          content: <TimesheetTaxTab applied={applied} onApply={handleApply} />,
        },
        {
          value: "pay-workers",
          label: "Pay workers",
          content: (
            <PayWorkersTab
              applied={applied}
              paid={paid}
              onTogglePaid={handleTogglePaid}
            />
          ),
        },
        {
          value: "supplier-refunds",
          label: "Supplier refunds",
          content: <SupplierRefundsTab />,
        },
      ]}
    />
  );
};

export default PayAndTax;
