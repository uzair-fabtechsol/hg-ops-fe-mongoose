import type { ScaffoldBatchStatus } from "@/types/accounts";

// The weekly batch is visible to Accounts only after a director approves it.
// Set it to "approved" to see the full batch, or to "draft" or "reapproval" for the other locked states.
export const SCAFFOLD_BATCH_STATUS: ScaffoldBatchStatus = "sent";
