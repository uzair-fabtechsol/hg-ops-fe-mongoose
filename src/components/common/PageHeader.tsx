// IMPORTS
import type { PageHeaderProps } from "@/types/ui";

// CMP
const PageHeader = ({
  pageHeading,
  pageDescription,
  pageHeaderRightSection,
}: PageHeaderProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">{pageHeading}</h1>
        <p className="text-sm text-muted-foreground">{pageDescription}</p>
      </div>

      {pageHeaderRightSection && <div>{pageHeaderRightSection}</div>}
    </div>
  );
};

export default PageHeader;
