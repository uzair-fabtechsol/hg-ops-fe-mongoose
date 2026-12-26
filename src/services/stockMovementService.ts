// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  GetStockMovementsQueryParams,
  GetStockMovementsResponse,
} from "@/response-types/stockMovementResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: GET /stock-movements. Axios leaves out the query values that are undefined.
// FUNCTION
export const getStockMovements = async (
  query: GetStockMovementsQueryParams,
) => {
  const response = await axiosClient.get<Success<GetStockMovementsResponse>>(
    "/stock-movements",
    { params: query },
  );

  return response.data;
};
