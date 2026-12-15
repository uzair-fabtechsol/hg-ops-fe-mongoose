// IMPORTS
import { Fragment } from "react";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";

// TYPES
type SurveyEntry = { id: string; text: string; meta: string };

type EntryListProps = {
  entries: SurveyEntry[];
  emptyText: string;
  // Without it the entries are read only
  onRemove?: (id: string) => void;
};

// A list of text entries, each with a small line under it and an optional Remove button
// CMP CMP CMP
const EntryList = ({ entries, emptyText, onRemove }: EntryListProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  if (entries.length === 0) {
    return <p className="text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ItemGroup className="gap-0">
      {entries.map(({ id, text, meta }, index) => (
        <Fragment key={id}>
          {index > 0 && <ItemSeparator />}
          <Item className="px-0 py-3">
            <ItemContent className="gap-0.5">
              <ItemTitle className="font-normal">{text}</ItemTitle>
              <ItemDescription>{meta}</ItemDescription>
            </ItemContent>
            {onRemove && (
              <ItemActions>
                <Button variant="destructive" onClick={() => onRemove(id)}>
                  Remove
                </Button>
              </ItemActions>
            )}
          </Item>
        </Fragment>
      ))}
    </ItemGroup>
  );
};

export default EntryList;
