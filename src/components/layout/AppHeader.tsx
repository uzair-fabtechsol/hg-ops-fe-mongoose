import { Bell, CircleHelp, Moon, Search, Sun } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { useLocation, useNavigate } from "react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { getRolePath } from "@/utils/navigation";

// CONSTANTS
// NOTE: only the header blurs what is behind it. The controls inside get a faint translucent tint and no blur of their own, so the header glass shows through them.
const GLASS_CONTROL = "bg-foreground/5 hover:bg-foreground/10";

// TYPES
type AppHeaderProps = {
  isLight: boolean;
  onToggleTheme: () => void;
};

// CMP
const AppHeader = ({ isLight, onToggleTheme }: AppHeaderProps) => {
  // VARS
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  // FUNCTIONS
  const handleSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = query.trim();
    if (!text) return;

    navigate(
      `${getRolePath(pathname, "search")}?q=${encodeURIComponent(text)}`,
    );
  };

  // JSX JSX JSX
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur-lg supports-backdrop-filter:bg-card/60">
      <SidebarTrigger />

      <div className="ml-auto flex items-center gap-2">
        <form
          role="search"
          onSubmit={handleSearch}
          className="hidden w-72 md:block"
        >
          <Input
            type="search"
            placeholder="Search jobs, scaffolds, clients…"
            aria-label="Search"
            leftIcon={<Search />}
            className={GLASS_CONTROL}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </form>

        <Badge variant="outline" className="gap-1.5 text-success">
          <span className="size-1.5 rounded-full bg-success" />
          Live
        </Badge>

        <Button
          variant="outline"
          size="icon"
          aria-label="Toggle theme"
          className={GLASS_CONTROL}
          onClick={onToggleTheme}
        >
          {isLight ? <Moon /> : <Sun />}
        </Button>

        <Button
          to={getRolePath(pathname, "help")}
          variant="outline"
          size="icon"
          aria-label="Help"
          className={GLASS_CONTROL}
        >
          <CircleHelp />
        </Button>

        <Button
          to={getRolePath(pathname, "notifications")}
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className={cn("relative", GLASS_CONTROL)}
        >
          <Bell />
          <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />
        </Button>
      </div>
    </header>
  );
};

export default AppHeader;
