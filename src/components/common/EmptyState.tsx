// IMPORTS
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { ICON_TONE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";

// TYPES
type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  // Optional button or link under the text
  action?: ReactNode;
};

// CMP
const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Card className="rounded-lg">
      <CardContent className="flex flex-col items-center gap-6 px-6 py-10 text-center sm:flex-row sm:gap-8 sm:px-8 sm:text-left">
        <div className="relative flex h-28 w-40 shrink-0 items-center justify-center">
          <svg
            aria-hidden="true"
            className="size-full text-primary"
            fill="none"
            viewBox="0 0 160 112"
          >
            <path
              d="M23 20v76m38-76v76m38-76v76m38-76v76M17 48h126M17 77h126"
              className="stroke-current opacity-30"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="m23 77 38-29m0 29 38-29m0 29 38-29"
              className="stroke-current opacity-25"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M15 77h136l-5 8H20l-5-8Z"
              className="fill-current opacity-20"
            />
            <path
              d="m39 60 41-35 42 35-5 8-37-31-36 31-5-8Z"
              className="fill-current opacity-15"
            />
            <path
              d="m39 60 41-35 42 35M45 59l35-29 36 29"
              className="stroke-current"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="m55 50 7 8m10-17 8 8m3-8 9 8m9-1 8 8"
              className="stroke-current opacity-40"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M17 98h126"
              className="stroke-current opacity-25"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div
            className={cn(
              "absolute bottom-0 right-0 flex size-10 items-center justify-center rounded-full shadow-sm [&_svg]:size-5",
              ICON_TONE_CLASSES.success,
            )}
          >
            <Icon aria-hidden="true" />
          </div>
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
          {action && <div className="mt-4">{action}</div>}
        </div>
      </CardContent>
    </Card>
  );
};

export default EmptyState;
