import type { LucideIcon, LucideProps } from "lucide-react";
import type { ComponentProps, ReactNode, Ref } from "react";
import type { Control, FieldValues, Path } from "react-hook-form";
import type { Input } from "@/components/ui/input";
import type { Textarea } from "@/components/ui/textarea";
import type { ButtonProps } from "@/components/ui/button";
import type { JobLocation } from "@/response-types/jobResponseType";

export type AppTableAlign = "left" | "center" | "right";

// A column without render must point at a real field of the row.
// A column with render can use any key, for example "action".
export type AppTableColumn<Row> = {
  label: string;
  align?: AppTableAlign;
} & (
  | { key: Extract<keyof Row, string>; render?: (row: Row) => ReactNode }
  | { key: string; render: (row: Row) => ReactNode }
);

// For a table whose server splits the rows into pages: its data is one page only
export type AppTableServerPagination = {
  // Starts at 1
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  // Locks the page buttons while a page loads
  isLoading?: boolean;
};

export type StatusTone = "neutral" | "success" | "warning" | "danger";

export type StatusBadgeItem = {
  label: string;
  tone: StatusTone;
};

export type MetricItem = {
  label: string;
  value: string | number;
  tone?: StatusTone;
};

export type ItemsListTone = StatusTone | "info";

export type ItemsListItem = {
  title: string;
  description: string;
  icon?: LucideIcon;
  tone?: ItemsListTone;
  // Short text shown at the start of the row, for example the company
  tag?: string;
  badge?: StatusBadgeItem;
  // Short muted text on the right of the row, for example a time
  meta?: string;
  action?: {
    label: string;
    // Without a path the button is a normal button, for example one that opens a dialog
    to?: string;
  };
};

export type ItemsListSection = {
  title: string;
  items: ItemsListItem[];
};

export type ChartTone = StatusTone | "primary";

export type ChartSegment = {
  label: string;
  value: number;
  tone: ChartTone;
  // Draws the part dimmed, for example a figure that is eliminated
  faded?: boolean;
};

export type ColorLegendItem = {
  label: string;
  tone: ChartTone;
  value?: number;
};

export type TimelineItem = {
  title: string;
  description: ReactNode;
  tone?: StatusTone;
};

export type TeamCardItem = {
  name: string;
  status: StatusBadgeItem;
  members: string;
  workload: string;
  stats: MetricItem[];
};

export type StatCardItem = {
  // Shown at the bottom of the card, for example an input
  children?: ReactNode;
  label: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  badges?: StatusBadgeItem[];
  // Label and value rows under the number, for example the margin
  details?: MetricItem[];
  link?: {
    label: string;
    href: string;
  };
};

export type LinkCardItem = {
  title: string;
  description: string;
  icon: LucideIcon;
  className?: string;
  tone?: ItemsListTone;
  // Opens another page. Use onClick instead to stay on the page.
  to?: string;
  onClick?: () => void;
};

// TODO: delete this type together with src/components/common/FilterBar.tsx, which nothing imports
export type FilterField<Key extends string = string> = {
  key: Key;
  label: string;
  options: { value: string; label: string }[];
};

// One choice of an AppFilter: the person sees itemLabel, and the app uses itemValue
export type AppFilterItem<Value extends string = string> = {
  itemLabel: string;
  itemValue: Value;
};

export type AppDatePickerProps = {
  id: string;
  label: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  // The first and last day that can be picked
  minDate?: Date;
  maxDate?: Date;
};

// What a dropdown needs when the server searches and pages its list
export type ServerSearchProps = {
  searchPlaceholder: string;
  // Runs once the typing stops, with the text trimmed. Also runs with "" when the dropdown appears.
  onSearchChange: (search: string) => void;
  // The first page is 1
  page: number;
  pageCount: number;
  // How many items all the pages hold together
  totalCount: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
  // Shown when there are no items
  emptyText: string;
};

// A finished stretch of time a person worked on one job
export type JobVisit = { job: string; start: Date; end: Date };

// A short answer on a help page, shown with an icon
export type HelpTopic = {
  title: string;
  description: string;
  icon: LucideIcon;
};

// A question or an install step on a help page
export type HelpItem = { title: string; description: string };

// Sets the colours of an AppDialog and its icon. It never changes how the dialog behaves.
export type AppDialogVariant =
  "default" | "info" | "success" | "warning" | "danger";

export type AppDialogSize = "md" | "lg" | "xl" | "screen";

export type AppDialogVariantStyle = {
  // Shown when the dialog gets no icon of its own
  icon?: LucideIcon;
  iconClassName: string;
  titleClassName: string;
  // The background of the close button while the pointer is on it
  closeButtonClassName: string;
};

// Sets the colours of an AppAlert and its icon
export type AppAlertVariant =
  "default" | "info" | "success" | "warning" | "danger";

export type AppAlertVariantStyle = {
  // The variant of the shadcn Alert that gives the colours
  alertVariant: "primary" | "info" | "success" | "warning" | "destructive";
  // Shown when the alert gets no icon of its own
  icon: LucideIcon;
};

// One option of an AppDropDownMenu
export type AppDropDownMenuItem = {
  label: string;
  // Runs when the option is chosen. The menu closes by itself.
  onSelect: () => void;
  icon?: LucideIcon;
  // "destructive" colours an option such as delete or make inactive
  variant?: "default" | "destructive";
};

// The props every form field component takes
export type FormFieldProps<Values extends FieldValues, Output> = {
  // Output is what the form's schema turns the values into on submit
  control: Control<Values, unknown, Output>;
  name: Path<Values>;
  label: ReactNode;
  // Keeps the label for screen readers only
  isLabelHidden?: boolean;
  error?: string;
  hint?: ReactNode;
  disabled?: boolean;
  // Classes of the whole field, for example to span two columns
  fieldClassName?: string;
};

// A field of the form that holds the photo files chosen from the device
export type PhotoPreviewThumbProps = {
  file: File;
};

export type FormPhotoUploadFieldProps<
  Values extends FieldValues,
  Output,
> = Omit<FormFieldProps<Values, Output>, "disabled"> & {
  // Shown when there is no photo yet
  emptyText: string;
  buttonLabel: string;
  // The file types offered, for example "image/jpeg,image/png"
  accept: string;
  // The button is disabled once this many photos are chosen
  maxPhotos: number;
};

// A field of the form that holds the URLs of photos already saved, each with a button to remove it
export type FormSavedPhotosFieldProps<
  Values extends FieldValues,
  Output,
> = Omit<FormFieldProps<Values, Output>, "disabled">;

export type FormLocationFieldProps<
  Values extends FieldValues & { location: JobLocation | null },
  Output,
> = Pick<
  FormFieldProps<Values, Output>,
  "control" | "label" | "error" | "fieldClassName"
> & {
  mapHeightClassName?: string;
};

export type LocationMapCanvasProps = {
  location: JobLocation | null;
  onLocationSelect?: (location: JobLocation) => void;
  markers?: LocationMapMarker[];
  selectedMarkerId?: string | null;
  onMarkerSelect?: (markerId: string) => void;
  fitMarkers?: boolean;
  mapHeightClassName?: string;
  showCoordinates?: boolean;
  containerRef?: (element: HTMLDivElement | null) => void;
};

export type LocationMapStyle = "liberty" | "bright" | "positron" | "satellite";

export type LocationMapMarker = {
  id: string;
  location: JobLocation;
  color: string;
};

// A photo that was just taken or chosen, shown before it is uploaded
export type PhotoPreview = {
  id: string;
  url: string;
};

// The word typed to confirm an action
export type ConfirmValues = { word: string };

export type AppAlertProps = {
  title: ReactNode;
  description?: ReactNode;
  // Only changes the colours and the icon
  variant?: AppAlertVariant;
  // Replaces the icon of the variant
  icon?: LucideIcon;
};

export type AppButtonProps = ButtonProps;

export type AppIconProps = LucideProps & {
  icon: LucideIcon;
  // Takes the colour of the text around it, for example inside a button
  inheritColor?: boolean;
};

export type StepTrackProps = {
  // The names of the steps, in order
  steps: string[];
  // Index of the step happening now. Steps before it are done
  currentStep: number;
};

export type AppStepperProps = {
  // The names of the steps, in order
  steps: string[];
  // Index of the step on screen
  currentStep: number;
  isPreviousDisabled: boolean;
  isNextDisabled: boolean;
  onPrevious: () => void;
  onNext: () => void;
  // The body of the step on screen
  children: ReactNode;
};

export type AppDialogProps = {
  open: boolean;
  // Runs when the X, the Escape key or a click outside asks to close the dialog
  onClose: () => void;
  title: ReactNode;
  // Keep it to one short line. Longer text goes in the content.
  description?: ReactNode;
  // Only changes the colours and the icon
  variant?: AppDialogVariant;
  // Replaces the icon of the variant. The default variant has none of its own.
  icon?: LucideIcon;
  size?: AppDialogSize;
  // The scrolling middle part
  children?: ReactNode;
  // Only the buttons that do something. No Cancel or Close button, as the X and a click outside close the dialog.
  footer?: ReactNode;
  // Makes the content and footer one form, so a submit button in the footer sends it
  onSubmit?: ComponentProps<"form">["onSubmit"];
  // Nothing closes the dialog while true. Only for something that would be lost, for example sign-in details shown once.
  isLocked?: boolean;
  // Shows only a loader, until the content is ready
  isLoading?: boolean;
};

export type AppDropDownMenuProps = {
  items: AppDropDownMenuItem[];
  // Names the button for screen readers, for example "Actions for Sam"
  label?: string;
  // Locks the button and shows a spinner while a chosen action runs
  isLoading?: boolean;
};

export type AppTableProps<Row> = {
  columns: AppTableColumn<Row>[];
  data: Row[];
  onRowClick?: (row: Row) => void;
  // Highlights the row, for example the one shown in a detail panel
  isRowSelected?: (row: Row) => boolean;
  // Splits the rows into pages and shows the page controls under the table
  hasPages?: boolean;
  pageSize?: number;
  // Use instead of hasPages when the server splits the rows into pages
  serverPagination?: AppTableServerPagination;
};

export type AppFilterProps<Value extends string> = {
  label: string;
  items: AppFilterItem<Value>[];
  // The itemValue of the chosen item
  value: Value;
  onChange: (value: NoInfer<Value>) => void;
};

export type AppSearchBarProps = {
  placeholder: string;
  // Runs once the typing stops, with the text trimmed. Also runs with "" when the bar appears.
  onChange: (search: string) => void;
  // Sets the width of the bar, for example "max-w-sm"
  className?: string;
};

export type AppNumberFilterProps = {
  label: string;
  placeholder: string;
  // Runs once the typing stops, with undefined for an empty box. Also runs when the filter appears.
  onChange: (value: number | undefined) => void;
};

export type AppSearchFilterProps = ServerSearchProps & {
  label: string;
  // Only the items of the current page, as the server returned them
  items: AppFilterItem[];
  // Listed above the server's items while nothing is searched, for example "All companies"
  pinnedItem?: AppFilterItem;
  // The itemValue of the chosen item
  value: string;
  onChange: (value: string) => void;
};

// One chosen item, or several with isMultiple
export type SearchSelectSelection =
  | {
      isMultiple?: false;
      // The itemValue of the chosen item
      value: string;
      onChange: (value: string) => void;
    }
  | {
      isMultiple: true;
      // The itemValue of every chosen item
      value: string[];
      onChange: (values: string[]) => void;
    };

export type ServerSearchSelectProps = ServerSearchProps & {
  id: string;
  // The items chosen before the dropdown appears, so they are named even when the current page does not list them
  initialItems?: AppFilterItem[];
  // Only the items of the current page, as the server returned them
  items: AppFilterItem[];
  // Listed above the server's items while nothing is searched, for example "All companies"
  pinnedItem?: AppFilterItem;
  // Shown while no item is chosen
  placeholder?: string;
  isInvalid?: boolean;
  disabled?: boolean;
  triggerRef?: Ref<HTMLButtonElement>;
  triggerClassName?: string;
} & SearchSelectSelection;

export type AppLoaderProps = {
  // Sets the space around the spinner, for example "py-4"
  className?: string;
};

export type SectionCardProps = {
  title: string;
  icon: LucideIcon;
  // Optional content on the right of the title, for example a link
  action?: ReactNode;
  // Shown in a section at the bottom of the card, for example a button
  footer?: ReactNode;
  // "danger" outlines the card in red, for items that need urgent attention
  tone?: "default" | "danger";
  children: ReactNode;
};

export type CardGridProps = {
  columns: 2 | 3 | 4 | 5;
  children: ReactNode;
  className?: string;
};

export type PageFlexColProps = {
  children: ReactNode;
  // Shows a Back button above the page that goes 1 step back in history
  backButton?: boolean;
};

export type PageHeaderProps = {
  pageHeading: ReactNode;
  pageDescription: ReactNode;
  // Optional content on the right side, for example a button
  pageHeaderRightSection?: ReactNode;
};

export type TimelineProps = {
  items: TimelineItem[];
};

export type KeyValueListProps = {
  items: MetricItem[];
};

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  // One short line under the title
  description: string;
  // The full explanation, shown in the content
  message?: string;
  // What is being confirmed, shown under the message
  children?: ReactNode;
  // Why the confirmed request failed, shown as an alert in the content
  errorMessage?: string;
  confirmLabel: string;
  // "danger" also turns the confirm button red, for actions that are hard to undo
  variant?: AppDialogVariant;
  icon?: LucideIcon;
  // When set, the user must type this word before the confirm button works
  confirmWord?: string;
  onConfirm: () => void;
  onClose: () => void;
  // Pass it when confirming sends a request. The button shows a spinner while true, and the dialog stays open until the caller closes it.
  isPending?: boolean;
};

export type FormInputFieldProps<Values extends FieldValues, Output> = Omit<
  ComponentProps<typeof Input>,
  // The form sets these
  "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"
> &
  // A field of the form that holds a string
  FormFieldProps<Values, Output> & {
    // For a field the form has no default for, such as one made from the server's rows
    defaultValue?: string;
    // Runs after the value changes, for example to clear a message
    onChange?: (value: string) => void;
    // Runs when the input loses focus, for example to save an edited cell
    onBlur?: () => void;
  };

// A field of the form that holds a string
export type FormSelectFieldProps<
  Values extends FieldValues,
  Output,
> = FormFieldProps<Values, Output> & {
  options: { value: string; label: string }[];
  // Shown while no option is chosen
  placeholder?: string;
  // Runs after the value changes, for example to fill other fields
  onChange?: (value: string) => void;
  // Sets the width of the dropdown button, for example in a table
  triggerClassName?: string;
};

export type FormSearchSelectOption = { value: string; label: string };

export type AppPaginationProps = {
  // The first page is 1
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  isDisabled?: boolean;
};

export type FormCardOption = {
  value: string;
  label: string;
  description: string;
};

// A field of the form that holds a string, or a list of strings when isMultiple
export type FormCardSelectFieldProps<Values extends FieldValues, Output> = Pick<
  FormFieldProps<Values, Output>,
  "control" | "name" | "label" | "error" | "hint" | "disabled"
> & {
  // Only the options of the current page, as the server returned them
  options: FormCardOption[];
  // The chosen options, listed above the cards so each stays visible on any page
  selectedOptions: FormCardOption[];
  isMultiple?: boolean;
  // With isMultiple, no more cards can be chosen after this many
  maxSelected?: number;
  // Runs after a card is chosen, not after it is removed
  onSelect?: (option: FormCardOption) => void;
  // The first page is 1
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
  // The cards belong to an earlier request, so none can be chosen
  isStale: boolean;
  // Shown when there are no options
  emptyText: string;
};

export type FormSearchSelectProps<
  Values extends FieldValues,
  Output,
> = ServerSearchProps & {
  // Output is what the form's schema turns the values into on submit
  control: Control<Values, unknown, Output>;
  // A field of the form that holds a string, or a list of strings when isMultiple
  name: Path<Values>;
  label: string;
  error?: string;
  // Shown while no option is chosen
  placeholder: string;
  // Only the options of the current page, as the server returned them
  options: FormSearchSelectOption[];
  // Shown beside the dropdown, for example a button
  action?: ReactNode;
  // Listed above the options while nothing is searched, for example "No gang"
  pinnedOption?: FormSearchSelectOption;
} & (
    | {
        isMultiple?: false;
        // Runs after an option is chosen, for example to clear other fields
        onChange?: (value: string) => void;
      }
    | { isMultiple: true; onChange?: never }
  ) & {
    // The options chosen when the form opens, for example while editing
    initialOptions?: FormSearchSelectOption[];
  };

export type FormTextareaFieldProps<Values extends FieldValues, Output> = Omit<
  ComponentProps<typeof Textarea>,
  // The form sets these
  "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"
> &
  // A field of the form that holds a string
  FormFieldProps<Values, Output>;

export type FormFieldLayoutProps = {
  // The id of the control the label belongs to. A group of controls has none.
  htmlFor?: string;
  label: ReactNode;
  isLabelHidden?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
};

export type ReadOnlyFieldProps = {
  label: ReactNode;
  value: string;
  // Shown while there is no value
  placeholder?: string;
  hint?: ReactNode;
  disabled?: boolean;
  fieldClassName?: string;
};

export type FormSectionProps = {
  number: number;
  title: string;
  children: ReactNode;
};

export type BackButtonProps = {
  onBack: () => void;
  // Text on the button, for example "Back to job cost & profitability"
  label?: string;
};

export type AppCarouselProps = {
  // One entry per slide
  slides: ReactNode[];
  // The slide shown first, 0 for the first one
  startIndex?: number;
  // Names the carousel for screen readers, for example "Before photos"
  ariaLabel: string;
  // Runs with the number of the slide the carousel settles on, 0 for the first one
  onIndexChange?: (index: number) => void;
};

export type ImageLightboxProps = {
  open: boolean;
  onClose: () => void;
  // The image URLs, shown one per slide
  images: string[];
  // The image shown first, 0 for the first one
  startIndex?: number;
  title: string;
  // Each image gets this text and its number, for example "Before photo 2"
  altPrefix: string;
  // Shows a Delete button in the footer that asks to delete the image on screen
  onDelete?: (image: string) => void;
};

export type ImageLightboxBodyProps = {
  title: string;
  images: string[];
  startIndex: number;
  altPrefix: string;
  onDelete?: (image: string) => void;
};
