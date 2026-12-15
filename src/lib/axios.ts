// IMPORTS
import axios, { isAxiosError } from "axios";

import type { ApiErrorResponse } from "@/response-types/authResponseType";
import { removeStoredUser } from "@/utils/userStorage";

// TYPES
declare module "axios" {
  interface InternalAxiosRequestConfig {
    // Set on a request that was already sent again after a token refresh
    isRetry?: boolean;
  }
}

// CONSTANTS
// NOTE: a request that needs longer, such as a photo upload, sets its own timeout
const REQUEST_TIMEOUT_MS = 30_000;

const ROTATE_TOKEN_URL = "/auth/rotate-token";

// A 401 from these does not mean the access token expired, for example a wrong password
const NO_REFRESH_URLS = [
  "/auth/signin",
  "/auth/signup/admin",
  "/auth/logout",
  ROTATE_TOKEN_URL,
];

const ROTATE_LOCK_NAME = "hg-ops-rotate-token";

// NOTE: the message is the only thing that tells this 401 apart. See "Inactive Accounts" in the auth API guide.
const INACTIVE_ACCOUNT_MESSAGE = "This account is inactive";

const SIGN_IN_PATH = "/auth/signin";

// NOTE: every API request goes through this client. VITE_API_BASE_URL comes from the .env file.
export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  // NOTE: sign-in uses httpOnly cookies, so every request must send them, also to another origin
  withCredentials: true,
});

// DIVIDER Token refresh ------------------------------------------
// The one rotation running in this tab, shared by every request that waits for it
let rotation: Promise<void> | null = null;

// HELPER FUNCTIONS
const requestNewTokens = async () => {
  await axiosClient.post(ROTATE_TOKEN_URL);
};

// NOTE: a refresh token works only once, and using an old one ends the session. The lock makes other tabs wait, so each rotation sends the newest cookie.
const requestNewTokensInTurn = async () => {
  // Browsers offer locks only on HTTPS and localhost
  if (!navigator.locks) return requestNewTokens();

  await navigator.locks.request(ROTATE_LOCK_NAME, requestNewTokens);
};

const rotateTokensOnce = () => {
  rotation ??= requestNewTokensInTurn().finally(() => {
    rotation = null;
  });

  return rotation;
};

// A full page load, so nothing cached for the old session stays in memory
const endSession = () => {
  removeStoredUser();

  if (window.location.pathname !== SIGN_IN_PATH) {
    window.location.replace(SIGN_IN_PATH);
  }
};

// DIVIDER Handling of a 401 ------------------------------------------
// Inactive account: sign the user out. Expired access token: get new tokens, then send the request again, once.
axiosClient.interceptors.response.use(undefined, async (error: unknown) => {
  if (!isAxiosError<ApiErrorResponse>(error)) throw error;
  if (error.response?.status !== 401) throw error;

  // The server has already revoked the session and cleared the cookies, so no logout call or refresh is needed
  if (error.response.data?.message === INACTIVE_ACCOUNT_MESSAGE) {
    endSession();
    throw error;
  }

  const request = error.config;

  if (
    !request ||
    request.isRetry ||
    NO_REFRESH_URLS.includes(request.url ?? "")
  ) {
    throw error;
  }

  try {
    await rotateTokensOnce();
  } catch (rotationError) {
    // NOTE: only a 401 means the session is over. Offline, rate limit or a server error keeps the user signed in.
    if (isAxiosError(rotationError) && rotationError.response?.status === 401) {
      endSession();
      throw error;
    }

    throw rotationError;
  }

  // NOTE: safe for a request that changes data too, because the server rejected it before doing anything
  request.isRetry = true;

  return axiosClient(request);
});
