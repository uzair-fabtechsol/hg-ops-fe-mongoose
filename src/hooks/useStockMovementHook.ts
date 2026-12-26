// IMPORTS
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { GetStockMovementsQueryParams } from "@/response-types/stockMovementResponseType";
import { getStockMovements } from "@/services/stockMovementService";

// CONSTANTS
// Every stock movement key lives here, so any other code reuses it from this object
export const STOCK_MOVEMENT_KEYS = {
  all: ["stockMovements"],
  list: ["stockMovements", "list"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetStockMovements = (
  query: GetStockMovementsQueryParams = {},
) =>
  useQuery({
    queryKey: [...STOCK_MOVEMENT_KEYS.list, query],
    queryFn: () => getStockMovements(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });
