import { Outlet } from "react-router";

import AppHeader from "@/components/layout/AppHeader";
import AppSidebar from "@/components/layout/AppSidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useThemeToggle } from "@/hooks/useThemeToggle";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";

type AppOfficeLayoutProps = {
  brand: AppBrand;
  groups: NavGroup[];
  user: AppUser;
  className?: string;
};

// Shared office shell: left sidebar, sticky header and the routed page content.
// It also owns the light/dark theme, so every office layout gets the header toggle.
// CMP
const AppOfficeLayout = ({
  brand,
  groups,
  user,
  className,
}: AppOfficeLayoutProps) => {
  // VARS
  const { isLight, toggleTheme } = useThemeToggle();

  // FUNCTIONS

  // JSX
  return (
    <SidebarProvider className={className}>
      <AppSidebar brand={brand} groups={groups} user={user} />
      <SidebarInset>
        <AppHeader isLight={isLight} onToggleTheme={toggleTheme} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppOfficeLayout;
