// IMPORTS
import type { ReactNode } from "react";

import { Separator } from "@/components/ui/separator";

// TYPES
type PageSectionProps = {
  title: string;
  description?: string;
  // Lets other parts of the page link to this section
  id?: string;
  children: ReactNode;
};

// A titled block of a page: heading, description and a dividing line above the content
// CMP CMP CMP
const PageSection = ({
  title,
  description,
  id,
  children,
}: PageSectionProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <section id={id} className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <h2 className="text-xs font-bold tracking-widest whitespace-nowrap text-primary-light uppercase">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        <Separator className="w-auto min-w-4 flex-1" />
      </div>

      {children}
    </section>
  );
};

export default PageSection;
