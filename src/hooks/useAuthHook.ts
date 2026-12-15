// IMPORTS
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router";

import { ROLE_HOME_PATHS } from "@/constants/auth";
import {
  getMe,
  logout,
  rotateToken,
  signin,
  signupAdmin,
} from "@/services/authService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";
import { removeStoredUser, saveStoredUser } from "@/utils/userStorage";

// TYPES
// What the cache holds under AUTH_KEYS.me
type MeCache = Awaited<ReturnType<typeof getMe>>;

// CONSTANTS
// Every auth key lives here, so any other code reuses it from this object
export const AUTH_KEYS = {
  all: ["auth"],
  signupAdmin: ["auth", "signupAdmin"],
  signin: ["auth", "signin"],
  rotateToken: ["auth", "rotateToken"],
  logout: ["auth", "logout"],
  me: ["auth", "me"],
} as const;

// Longer than other data: the signed-in user rarely changes, and every request counts toward the rate limit
const ME_STALE_TIME_MS = 5 * 60_000;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetMe = ({ enabled = true } = {}) => {
  const query = useQuery({
    queryKey: AUTH_KEYS.me,
    queryFn: getMe,
    staleTime: ME_STALE_TIME_MS,
    enabled,
  });
  const { data } = query;

  // NOTE: the server decides who is signed in, so its answer replaces the copy saved on this device
  useEffect(() => {
    if (data) saveStoredUser(data.data.user);
  }, [data]);

  return query;
};

// FUNCTION
export const useSignupAdmin = () =>
  useMutation({
    mutationKey: AUTH_KEYS.signupAdmin,
    mutationFn: signupAdmin,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useSignin = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationKey: AUTH_KEYS.signin,
    mutationFn: signin,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: data cached for an earlier user, above all who is signed in, must not be reused
      queryClient.removeQueries();
      // NOTE: sign-in returns the same user as GET /auth/me, so it fills that cache and the next page needs no extra request
      queryClient.setQueryData<MeCache>(AUTH_KEYS.me, {
        status: "success",
        message: "Current user retrieved successfully",
        data: response.data,
      });
      // Saved before the redirect, so the next page can read it
      saveStoredUser(response.data.user);
      // NOTE: redirecting here, not in the form, still works if the form is replaced while the request runs
      navigate(ROLE_HOME_PATHS[response.data.user.role], { replace: true });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useRotateToken = () =>
  useMutation({
    mutationKey: AUTH_KEYS.rotateToken,
    mutationFn: rotateToken,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationKey: AUTH_KEYS.logout,
    mutationFn: logout,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: cached data and the saved user belong to whoever signed out, so the next user must not see them
      queryClient.removeQueries();
      removeStoredUser();
      // NOTE: only a successful logout leaves the page. After a failure the session is still active.
      navigate("/auth/signin", { replace: true });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};
