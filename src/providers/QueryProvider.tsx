// IMPORTS
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { queryClient } from "@/lib/queryClient";

// TYPES
type QueryProviderProps = {
  children: ReactNode;
};

// Gives the whole app access to TanStack Query
// CMP
const QueryProvider = ({ children }: QueryProviderProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default QueryProvider;
