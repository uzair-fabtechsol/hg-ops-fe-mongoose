// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CorrectVanStockRequestBody,
  CorrectVanStockResponse,
  GetVanStocksQueryParams,
  GetVanStocksResponse,
  RestockVanRequestBody,
  RestockVanResponse,
  UseVanStockRequestBody,
  UseVanStockResponse,
} from "@/response-types/vanStockResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: GET /van-stocks. Axios leaves out the query values that are undefined.
// FUNCTION
export const getVanStocks = async (query: GetVanStocksQueryParams) => {
  const response = await axiosClient.get<Success<GetVanStocksResponse>>(
    "/van-stocks",
    { params: query },
  );

  return response.data;
};

// NOTE: POST /van-stocks/restock. The quantity is added to the count.
// FUNCTION
export const restockVan = async (body: RestockVanRequestBody) => {
  const response = await axiosClient.post<Success<RestockVanResponse>>(
    "/van-stocks/restock",
    body,
  );

  return response.data;
};

// NOTE: POST /van-stocks/correct. The quantity becomes the count.
// FUNCTION
export const correctVanStock = async (body: CorrectVanStockRequestBody) => {
  const response = await axiosClient.post<Success<CorrectVanStockResponse>>(
    "/van-stocks/correct",
    body,
  );

  return response.data;
};

// NOTE: POST /van-stocks/use. The body is the whole list of the visit, and only the difference is taken from or put back in the van.
// FUNCTION
export const recordMaterialUsage = async (body: UseVanStockRequestBody) => {
  const response = await axiosClient.post<Success<UseVanStockResponse>>(
    "/van-stocks/use",
    body,
  );

  return response.data;
};
