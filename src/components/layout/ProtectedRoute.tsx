// IMPORTS
import { isAxiosError } from "axios";
import { CloudOff } from "lucide-react";
import { Navigate, Outlet } from "react-router";

import EmptyState from "@/components/common/EmptyState";
import ProtectedRoutePageLoader from "@/components/common/ProtectedRoutePageLoader";
import { Button } from "@/components/ui/button";
import { ROLE_HOME_PATHS } from "@/constants/auth";
import { useGetMe } from "@/hooks/useAuthHook";
import type { UserRole } from "@/response-types/authResponseType";

// TYPES
type ProtectedRouteProps = {
  allowedRoles: UserRole[];
};

// Shows the pages inside it only to a signed-in user with an allowed role.
// NOTE: this only decides what is shown. The server is what protects the data.
// CMP
const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  // VARS
  // The server says who is signed in. The copy in local storage can be edited, so it is not trusted here.
  const { data, error, isFetching, refetch } = useGetMe();
  const user = data?.data.user;

  // FUNCTIONS
  const handleRetry = () => refetch();

  // JSX
  // A known user keeps the page, even when a later check fails, for example without signal
  if (user) {
    if (!allowedRoles.includes(user.role)) {
      return <Navigate to={ROLE_HOME_PATHS[user.role]} replace />;
    }

    return <Outlet />;
  }

  if (isAxiosError(error) && error.response?.status === 401) {
    return <Navigate to="/auth/signin" replace />;
  }

  if (isFetching) return <ProtectedRoutePageLoader />;

  // Offline or a server problem: the session may still be fine, so the user is not signed out
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <EmptyState
        icon={CloudOff}
        title="Cannot check your sign-in"
        description="Check your connection and try again."
        action={<Button onClick={handleRetry}>Retry</Button>}
      />
    </div>
  );
};

export default ProtectedRoute;
