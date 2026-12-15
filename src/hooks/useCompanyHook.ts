// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { CLIENT_KEYS } from "@/hooks/clientHooks";
import { GANG_KEYS } from "@/hooks/gangHooks";
import { USER_KEYS } from "@/hooks/useUserHook";
import type { GetCompaniesQueryParams } from "@/response-types/companyResponseTypes";
import {
  createCompany,
  deleteCompany,
  getCompanies,
  getCompanyDetails,
  updateCompany,
} from "@/services/companyService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every company key lives here, so any other code reuses it from this object
export const COMPANY_KEYS = {
  all: ["companies"],
  create: ["companies", "create"],
  list: ["companies", "list"],
  details: ["companies", "details"],
  update: ["companies", "update"],
  delete: ["companies", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetCompanies = (
  query: GetCompaniesQueryParams = {},
  { enabled = true } = {},
) =>
  useQuery({
    queryKey: [...COMPANY_KEYS.list, query],
    queryFn: () => getCompanies(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// Waits until there is a company ID, for example until a row is chosen
// FUNCTION
export const useGetCompanyDetails = (companyId: string) =>
  useQuery({
    queryKey: [...COMPANY_KEYS.details, companyId],
    queryFn: () => getCompanyDetails(companyId),
    enabled: Boolean(companyId),
  });

// FUNCTION
export const useCreateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: COMPANY_KEYS.create,
    mutationFn: createCompany,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: COMPANY_KEYS.update,
    mutationFn: updateCompany,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.all });
      // NOTE: users, gangs and clients carry their company's details, so those are out of date too
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CLIENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: COMPANY_KEYS.delete,
    mutationFn: deleteCompany,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: only the lists, because the deleted company's details no longer exist
      queryClient.invalidateQueries({ queryKey: COMPANY_KEYS.list });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};
