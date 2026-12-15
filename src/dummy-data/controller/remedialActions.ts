import type { RemedialAction } from "@/types/controller";

export const REMEDIAL_ACTIONS: RemedialAction[] = [
  {
    reportId: "IR-490",
    scaffold: "SC-0344",
    site: "Mill Lane, Leeds",
    findings:
      "Corroded base plates and a loose access ladder. Toe board missing on the north return.",
    failedItems: [
      "Base plates and sole boards sound",
      "Guard rails and toe boards in place",
    ],
    owner: "R. Marsh (S2)",
    failedOn: "9 Oct",
    status: "open",
  },
  {
    reportId: "IR-482",
    scaffold: "SC-0362",
    site: "12 Kirkstall Rd, Leeds",
    findings: "Ledger bracing loose at lift 2.",
    failedItems: ["Ledgers and transoms secure"],
    owner: "A. Walker (S1)",
    failedOn: "6 Oct",
    status: "fixed",
    hasFollowUpToReview: true,
  },
  {
    reportId: "IR-478",
    scaffold: "SC-0351",
    site: "11 Oak Ave, Leeds",
    findings: "Two ties not tested on the east elevation.",
    failedItems: ["Ties secure and tested"],
    owner: "A. Walker (S1)",
    failedOn: "2 Oct",
    status: "closed",
  },
];
