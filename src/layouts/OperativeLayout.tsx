import { Clock, List, Settings, Truck } from "lucide-react";

import AppTabletLayout from "@/components/layout/AppTabletLayout";
import { useGetMe } from "@/hooks/useAuthHook";
import type { NavItem } from "@/types/navigation";

const ITEMS: NavItem[] = [
  { label: "Jobs", to: "/operative/jobs", icon: List },
  { label: "Clock", to: "/operative/clock", icon: Clock },
  { label: "Van stock", to: "/operative/van-stock", icon: Truck },
  { label: "Device", to: "/operative/device", icon: Settings },
];

// CMP
const OperativeLayout = () => {
  // VARS
  // NOTE: ProtectedRoute has already loaded the signed-in user, so this reads the cache
  const { data } = useGetMe();
  const user = data?.data.user;
  const gang = data?.data.gang;
  const subtitle = [
    gang && `Gang ${gang.gangCode}`,
    user?.companyDetails?.registeredBusinessName,
  ]
    .filter(Boolean)
    .join(" · ");

  // FUNCTIONS

  // JSX
  return (
    <AppTabletLayout
      brand={{ title: "Roofing Operative", subtitle }}
      items={ITEMS}
      userName={user?.fullName ?? ""}
      profilePath="/operative/profile"
    />
  );
};

export default OperativeLayout;
