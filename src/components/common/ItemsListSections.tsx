// IMPORTS
import ItemsList from "@/components/common/ItemsList";
import type { ItemsListSection } from "@/types/ui";

// TYPES
type ItemsListSectionsProps = {
  sections: ItemsListSection[];
};

// Several ItemsLists, one below the other, each with its own title
// CMP CMP CMP
const ItemsListSections = ({ sections }: ItemsListSectionsProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      {sections.map(({ title, items }) => (
        <div key={title} className="flex flex-col gap-1">
          <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            {title}
          </h3>
          <ItemsList items={items} />
        </div>
      ))}
    </div>
  );
};

export default ItemsListSections;
