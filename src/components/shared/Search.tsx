// IMPORTS
import { SearchX, Search as SearchIcon } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";

import ChoiceChips from "@/components/common/ChoiceChips";
import EmptyState from "@/components/common/EmptyState";
import ItemsListSections from "@/components/common/ItemsListSections";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import type { SearchGroup, SearchResult } from "@/types/shared";
import type { ItemsListSection } from "@/types/ui";

// TYPES
type SearchProps = {
  // Everything the user is allowed to find. The page filters it by the typed text.
  results: SearchResult[];
  // What the results are limited to, for example "across both companies"
  scope: string;
  // The groups the user can filter by, in this order. Jobs, scaffolds and clients by default.
  groups?: SearchGroup[];
};

type SearchFilter = "all" | SearchGroup;

// CONSTANTS
const GROUP_TITLES: Record<SearchGroup, string> = {
  jobs: "Jobs",
  scaffolds: "Scaffolds",
  clients: "Clients",
  "credit-notes": "Credit notes",
};

const DEFAULT_GROUPS: SearchGroup[] = ["jobs", "scaffolds", "clients"];

// Results for the text in the "q" part of the address, grouped as jobs, scaffolds and clients
// CMP CMP CMP
const Search = ({ results, scope, groups = DEFAULT_GROUPS }: SearchProps) => {
  // VARS
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const [filter, setFilter] = useState<SearchFilter>("all");

  const matches = results.filter(({ title, description }) =>
    `${title} ${description}`.toLowerCase().includes(query.toLowerCase()),
  );
  const countOf = (group: SearchGroup) =>
    matches.filter((result) => result.group === group).length;
  const filterOptions = [
    { value: "all" as const, label: `All · ${matches.length}` },
    ...groups.map((group) => ({
      value: group,
      label: `${GROUP_TITLES[group]} · ${countOf(group)}`,
    })),
  ];
  const sections: ItemsListSection[] = groups
    .filter((group) => filter === "all" || filter === group)
    .map((group) => ({
      title: GROUP_TITLES[group],
      items: matches
        .filter((result) => result.group === group)
        .map(({ title, description, to }) => ({
          title,
          description,
          action: { label: "Open", to },
        })),
    }))
    .filter(({ items }) => items.length > 0);

  // FUNCTIONS

  // JSX JSX JSX
  if (!query) {
    return (
      <PageFlexCol>
        <PageHeader
          pageHeading="Search"
          pageDescription="Find jobs, scaffolds and clients."
        />
        <EmptyState
          icon={SearchIcon}
          title="Search HG-Ops"
          description="Type a Connect reference, address or client name in the search box at the top."
        />
      </PageFlexCol>
    );
  }

  return (
    <PageFlexCol>
      <PageHeader
        pageHeading={`Results for “${query}”`}
        pageDescription={`${matches.length} results ${scope}`}
      />

      {matches.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No results"
          description="Try a Connect reference, address or client name."
        />
      ) : (
        <>
          <ChoiceChips
            options={filterOptions}
            value={filter}
            onChange={setFilter}
          />
          <ItemsListSections sections={sections} />
        </>
      )}
    </PageFlexCol>
  );
};

export default Search;
