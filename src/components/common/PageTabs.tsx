// IMPORTS
import type { ReactNode } from "react";
import { useSearchParams } from "react-router";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// TYPES
type PageTab = {
  value: string;
  label: string;
  // Usually a PageFlexCol with its own PageHeader and sections
  content: ReactNode;
};

type PageTabsProps = {
  tabs: PageTab[];
};

// Tabs on top of the page. Every tab renders its own header and sections.
// CMP CMP CMP
const PageTabs = ({ tabs }: PageTabsProps) => {
  // VARS
  // The active tab lives in the URL, so links can open a tab and reloads keep it
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab = tabs.some(({ value }) => value === tabParam)
    ? tabParam
    : tabs[0]?.value;

  // FUNCTIONS
  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value }, { replace: true });
  };

  // JSX JSX JSX
  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="gap-6">
      <TabsList variant="line">
        {tabs.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map(({ value, content }) => (
        <TabsContent key={value} value={value}>
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
};

export default PageTabs;
