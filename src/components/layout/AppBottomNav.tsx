import { NavLink } from "react-router";

import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/navigation";

type AppBottomNavProps = {
  items: NavItem[];
};

// CMP CMP CMP
const AppBottomNav = ({ items }: AppBottomNavProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-center gap-12 border-t bg-card px-4 py-2">
      {items.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              "flex min-w-24 flex-col items-center gap-1 rounded-md px-4 py-2 text-xs font-semibold text-muted-foreground",
              isActive && "bg-secondary text-primary-light",
            )
          }
        >
          <Icon className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
};

export default AppBottomNav;
