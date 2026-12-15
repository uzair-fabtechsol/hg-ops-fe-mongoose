// IMPORTS
import { createContext } from "react";

import type { ShowRecordView } from "@/types/planner";

// Set by a dialog that shows a record's details in its own content. Without it, the details open in a new dialog.
export const RecordViewContext = createContext<ShowRecordView | null>(null);
