import { LogOut, Moon, Sun } from "lucide-react";
import { Outlet, useLocation } from "react-router";

import AppBottomNav from "@/components/layout/AppBottomNav";
import AppLogo from "@/components/layout/AppLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/useAuthHook";
import { useThemeToggle } from "@/hooks/useThemeToggle";
import type { AppBrand, NavItem } from "@/types/navigation";

type AppTabletLayoutProps = {
  brand: AppBrand;
  items: NavItem[];
  userName: string;
  // Opens the profile page. Without it the user button signs out.
  profilePath?: string;
  className?: string;
};

// Shared tablet shell: compact header, routed page content and a bottom tab bar.
// It also owns the light/dark theme, so every tablet layout gets the header toggle.
// CMP
const AppTabletLayout = ({
  brand,
  items,
  userName,
  profilePath,
  className,
}: AppTabletLayoutProps) => {
  // VARS
  const { pathname } = useLocation();
  const { isLight, toggleTheme } = useThemeToggle();
  const { mutate: signOut, isPending: isSigningOut } = useLogout();

  // The header title follows the active tab
  const title =
    items.find((item) => item.to === pathname)?.label ?? brand.title;

  // FUNCTIONS
  const handleSignOut = () => signOut();

  // JSX JSX JSX
  return (
    <div
      className={`flex min-h-screen flex-col${className ? ` ${className}` : ""}`}
    >
      {/* NOTE: like the office sidebar, the header always keeps the dark palette (theme-dark), so it does not change with the light theme */}
      <header className="theme-dark sticky top-0 z-10 flex items-center gap-3 border-b bg-[linear-gradient(180deg,var(--brand-surface-from),var(--brand-surface-to))] px-4 py-3 text-foreground">
        <AppLogo />
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold leading-tight">{title}</h1>
          <p className="truncate text-xs text-muted-foreground">
            {brand.subtitle}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 text-success">
            <span className="size-1.5 rounded-full bg-success" />
            Online
          </Badge>
          <Button
            variant="outline"
            size="icon"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {isLight ? <Moon /> : <Sun />}
          </Button>
          {profilePath ? (
            <>
              <Button to={profilePath} variant="secondary">
                {userName}
              </Button>
              {/* The icon is passed as leftIcon, so the spinner replaces it while signing out */}
              <Button
                onClick={handleSignOut}
                loading={isSigningOut}
                leftIcon={<LogOut />}
                aria-label="Sign out"
                variant="ghost"
                size="icon"
              />
            </>
          ) : (
            <Button
              onClick={handleSignOut}
              loading={isSigningOut}
              rightIcon={<LogOut />}
              variant="secondary"
            >
              {userName}
            </Button>
          )}
        </div>
      </header>

      <main className="w-full flex-1 p-4 pb-28">
        {/* The content stays centred and readable on wide screens */}
        <div className="mx-auto w-full max-w-[960px]">
          <Outlet />
        </div>
      </main>

      <AppBottomNav items={items} />
    </div>
  );
};

export default AppTabletLayout;
