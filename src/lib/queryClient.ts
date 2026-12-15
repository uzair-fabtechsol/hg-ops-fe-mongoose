// IMPORTS
import { QueryCache, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { handleApiError } from "@/utils/apiError";

// CONSTANTS
// How long fetched data counts as fresh. After this it is stale, and the next use fetches it again.
const STALE_TIME_MS = 60_000;

// How long data stays in the cache after the last screen using it has closed
const CACHE_TIME_MS = 60_000;

const MAX_RETRIES = 2;

// HELPER FUNCTIONS
// A 4xx answer will not change on a second try, so only other failures are retried
const shouldRetry = (failureCount: number, error: Error) => {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  const isClientError = status !== undefined && status >= 400 && status < 500;

  return !isClientError && failureCount < MAX_RETRIES;
};

// NOTE: mutations keep the default of no retries, so a failed change is never sent again on its own
export const queryClient = new QueryClient({
  // NOTE: the error handling of every query. It runs once per failed request, after the retries, however many components use the query.
  queryCache: new QueryCache({
    onError: (error) => {
      handleApiError(error);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME_MS,
      gcTime: CACHE_TIME_MS,
      retry: shouldRetry,
    },
  },
});
