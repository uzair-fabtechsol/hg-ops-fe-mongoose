import { LogOut } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";

import AppLogo from "@/components/layout/AppLogo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLogout } from "@/hooks/useAuthHook";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";
import { getInitials } from "@/utils/format";
import { getRolePath } from "@/utils/navigation";

type AppSidebarProps = {
  brand: AppBrand;
  groups: NavGroup[];
  user: AppUser;
};

// CMP CMP CMP
const AppSidebar = ({ brand, groups, user }: AppSidebarProps) => {
  // VARS
  const { pathname } = useLocation();
  const { mutate: signOut, isPending: isSigningOut } = useLogout();

  // FUNCTIONS
  const handleSignOut = () => signOut();

  // JSX JSX JSX
  return (
    <Sidebar>
      {/* Same height as the sticky page header (h-16) so both bottom borders line up */}
      <SidebarHeader className="h-16 flex-row items-center gap-3  border-sidebar-border px-4 py-0">
        <AppLogo />
        <div className="min-w-0">
          <b className="block text-sm tracking-wide">{brand.title}</b>
          <span className="block truncate text-xs text-sidebar-foreground/70">
            {brand.subtitle.includes(" · ")
              ? brand.subtitle.split(" · ").slice(1).join(" · ")
              : brand.subtitle}
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="uppercase tracking-widest">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(({ label, to, icon: Icon }) => (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
                      isActive={
                        pathname === to || pathname.startsWith(`${to}/`)
                      }
                      render={<NavLink to={to} />}
                    >
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-3 pr-2">
          {/* The user block opens the profile page of the current role */}
          <Link
            to={getRolePath(pathname, "profile")}
            aria-label="Profile and settings"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-[calc(var(--radius-sm)*0.7)] p-2 hover:bg-sidebar-accent"
          >
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-sm">{user.name}</b>
              <span className="block truncate text-xs text-sidebar-foreground/70">
                {user.subtitle}
              </span>
            </div>
          </Link>
          {/* The icon is passed as leftIcon, so the spinner replaces it while signing out */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  onClick={handleSignOut}
                  loading={isSigningOut}
                  leftIcon={<LogOut />}
                  aria-label="Sign out"
                  variant="ghost"
                  size="icon"
                />
              }
            />
            {/* NOTE: it opens to the right, over the page, because in the light theme its dark background would hardly show on the dark sidebar */}
            <TooltipContent side="right">Sign Out</TooltipContent>
          </Tooltip>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
