// IMPORTS
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

import ProtectedRoutePageLoader from "@/components/common/ProtectedRoutePageLoader";
import { ROLE_HOME_PATHS } from "@/constants/auth";
import { useGetMe } from "@/hooks/useAuthHook";
import { hasStoredUser, removeStoredUser } from "@/utils/userStorage";

// Pages for a signed-out visitor. A signed-in user is sent to their own home page.
// CMP
const GuestRoute = () => {
  // VARS
  // NOTE: the server is only asked when someone signed in on this device, so a new visitor costs no request and sees no error
  const [wasSignedIn] = useState(hasStoredUser);
  const { data, error, isLoading } = useGetMe({ enabled: wasSignedIn });
  const user = data?.data.user;

  // FUNCTIONS

  // NOTE: a 401 means the stored session is dead — clean it up so the next visit skips the wasted request
  useEffect(() => {
    if (isAxiosError(error) && error.response?.status === 401) {
      removeStoredUser();
    }
  }, [error]);

  // JSX
  if (wasSignedIn && isLoading) return <ProtectedRoutePageLoader />;

  if (wasSignedIn && user) {
    return <Navigate to={ROLE_HOME_PATHS[user.role]} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
