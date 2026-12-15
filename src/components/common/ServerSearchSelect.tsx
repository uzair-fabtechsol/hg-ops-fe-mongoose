// IMPORTS
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useState, useEffectEvent, useEffect } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import {
  Combobox,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxInput,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
} from "@/components/ui/combobox";
import { Spinner } from "@/components/ui/spinner";
import { SEARCH_DELAY_MS } from "@/constants/ui";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/lib/utils";
import type { ServerSearchSelectProps, AppFilterItem } from "@/types/ui";

// The dropdown with a search box and pages, shared by FormSearchSelect and AppSearchFilter. A screen uses one of those two.
// NOTE: the server searches and pages. The component that uses this fetches the items.
// CMP
const ServerSearchSelect = ({
  id,
  items,
  pinnedItem,
  initialItems = [],
  placeholder,
  isInvalid = false,
  disabled,
  triggerRef,
  triggerClassName,
  searchPlaceholder,
  onSearchChange,
  page,
  pageCount,
  totalCount,
  onPageChange,
  isLoading,
  emptyText,
  ...selection
}: ServerSearchSelectProps) => {
  // VARS
  // The chosen items are kept, so their labels stay when another search or page no longer lists them
  const [chosenItems, setChosenItems] = useState<AppFilterItem[]>(initialItems);
  // A search without results has no pages, but is still shown as page 1 of 1
  const totalPages = Math.max(pageCount, 1);
  // What is in the search box. It follows every key, while onSearchChange waits.
  const [inputValue, setInputValue] = useState("");
  const search = useDebouncedValue(inputValue.trim(), SEARCH_DELAY_MS);
  const listedItems = pinnedItem && !search ? [pinnedItem, ...items] : items;
  const knownItems = [pinnedItem, ...items, ...chosenItems];
  const findItem = (value: string) =>
    knownItems.find((item) => item?.itemValue === value);
  const selectedItems = selection.isMultiple
    ? selection.value.flatMap((value) => findItem(value) ?? [])
    : [];
  const selected = selection.isMultiple
    ? null
    : (findItem(selection.value) ?? null);
  const triggerText = selection.isMultiple
    ? selectedItems.length > 0 && `${selectedItems.length} selected`
    : selected?.itemLabel;

  // NOTE: only the first load hides the search box and pages. Hiding them for a later search would interrupt the typing.
  const [hasLoaded, setHasLoaded] = useState(false);
  if (!isLoading && !hasLoaded) setHasLoaded(true);
  const isFirstLoad = isLoading && !hasLoaded && items.length === 0;

  // NOTE: an effect event, so only a new search runs this, not a new onSearchChange function on every render
  const passSearchOn = useEffectEvent((text: string) => onSearchChange(text));

  useEffect(() => {
    passSearchOn(search);
  }, [search]);

  // FUNCTIONS
  const chooseItems = (nextItems: AppFilterItem[]) => {
    if (!selection.isMultiple) return;

    setChosenItems(nextItems);
    selection.onChange(nextItems.map((item) => item.itemValue));
  };

  const handleValueChange = (next: AppFilterItem | AppFilterItem[] | null) => {
    if (Array.isArray(next)) {
      chooseItems(next);
      return;
    }
    if (!next || selection.isMultiple) return;

    setChosenItems([next]);
    selection.onChange(next.itemValue);
  };

  // JSX
  return (
    <>
      <Combobox
        multiple={selection.isMultiple === true}
        items={listedItems}
        // The server already filtered the items
        filter={null}
        value={selection.isMultiple ? selectedItems : selected}
        onValueChange={handleValueChange}
        itemToStringLabel={(item: AppFilterItem) => item.itemLabel}
        itemToStringValue={(item: AppFilterItem) => item.itemValue}
        isItemEqualToValue={(item: AppFilterItem, chosen: AppFilterItem) =>
          item.itemValue === chosen.itemValue
        }
        inputValue={inputValue}
        onInputValueChange={(text, details) => {
          // NOTE: choosing one of several items must keep the search, so more of its results can be chosen
          if (selection.isMultiple && "isItemPress" in details) {
            details.cancel();
            return;
          }
          setInputValue(text);
        }}
        disabled={disabled}
      >
        <ComboboxTrigger
          id={id}
          ref={triggerRef}
          aria-invalid={isInvalid}
          render={<AppButton variant="outline" fullWidth />}
          className={cn("justify-between font-normal", triggerClassName)}
        >
          {triggerText ? (
            <span className="truncate">{triggerText}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </ComboboxTrigger>

        <ComboboxContent>
          {isFirstLoad ? (
            <AppLoader className="min-h-32" />
          ) : (
            <>
              <ComboboxInput
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                showTrigger={false}
              />
              <ComboboxEmpty>
                {isLoading ? "Loading…" : emptyText}
              </ComboboxEmpty>
              <ComboboxList className="max-h-48">
                {(item: AppFilterItem) => (
                  <ComboboxItem key={item.itemValue} value={item}>
                    {item.itemLabel}
                  </ComboboxItem>
                )}
              </ComboboxList>

              {/* Shown even with one page, then with both buttons disabled */}
              <div className="flex flex-wrap items-center gap-2 border-t p-2">
                <span className="text-xs text-muted-foreground">
                  {items.length} of {totalCount}
                </span>
                <div className="ml-auto flex items-center gap-2">
                  <AppButton
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Previous page"
                    onClick={() => onPageChange(page - 1)}
                    disabled={isLoading || page <= 1}
                  >
                    <AppIcon icon={ChevronLeft} inheritColor />
                  </AppButton>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    {isLoading && <Spinner className="text-primary" />}
                    Page {page} of {totalPages}
                  </span>
                  <AppButton
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Next page"
                    onClick={() => onPageChange(page + 1)}
                    disabled={isLoading || page >= totalPages}
                  >
                    <AppIcon icon={ChevronRight} inheritColor />
                  </AppButton>
                </div>
              </div>
            </>
          )}
        </ComboboxContent>
      </Combobox>

      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedItems.map((item) => (
            <AppButton
              key={item.itemValue}
              type="button"
              variant="secondary"
              size="sm"
              aria-label={`Remove ${item.itemLabel}`}
              disabled={disabled}
              onClick={() =>
                chooseItems(
                  selectedItems.filter(
                    ({ itemValue }) => itemValue !== item.itemValue,
                  ),
                )
              }
              rightIcon={<AppIcon icon={X} inheritColor />}
            >
              {item.itemLabel}
            </AppButton>
          ))}
        </div>
      )}
    </>
  );
};

export default ServerSearchSelect;
