import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";
import { z } from "zod";

import type {
  AppAlertVariant,
  AppAlertVariantStyle,
  AppDialogSize,
  AppDialogVariant,
  AppDialogVariantStyle,
  ChartTone,
  ItemsListTone,
  StatusTone,
  AppTableAlign,
  CardGridProps,
} from "@/types/ui";

// How long the typing has to stop before a search is passed on, so it does not send a request per key
export const SEARCH_DELAY_MS = 300;

export const DATE_PICKER_PLACEHOLDER = "Pick a date";

export const ICON_TONE_CLASSES: Record<ItemsListTone, string> = {
  neutral: "bg-muted text-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-destructive",
  info: "bg-info-soft text-info",
};

export const APP_DIALOG_VARIANTS: Record<
  AppDialogVariant,
  AppDialogVariantStyle
> = {
  // NOTE: the close button needs the dark: class too, or its own dark hover colour wins
  default: {
    iconClassName: "bg-primary-light/15 text-primary-light",
    titleClassName: "text-primary-light",
    closeButtonClassName:
      "hover:bg-primary-light/15 dark:hover:bg-primary-light/15",
  },
  info: {
    icon: Info,
    iconClassName: ICON_TONE_CLASSES.info,
    titleClassName: "text-info",
    closeButtonClassName: "hover:bg-info-soft dark:hover:bg-info-soft",
  },
  success: {
    icon: CircleCheck,
    iconClassName: ICON_TONE_CLASSES.success,
    titleClassName: "text-success",
    closeButtonClassName: "hover:bg-success-soft dark:hover:bg-success-soft",
  },
  warning: {
    icon: TriangleAlert,
    iconClassName: ICON_TONE_CLASSES.warning,
    titleClassName: "text-warning",
    closeButtonClassName: "hover:bg-warning-soft dark:hover:bg-warning-soft",
  },
  danger: {
    icon: OctagonAlert,
    iconClassName: ICON_TONE_CLASSES.danger,
    titleClassName: "text-destructive",
    closeButtonClassName: "hover:bg-danger-soft dark:hover:bg-danger-soft",
  },
};

export const APP_ALERT_VARIANTS: Record<AppAlertVariant, AppAlertVariantStyle> =
  {
    default: { alertVariant: "primary", icon: Info },
    info: { alertVariant: "info", icon: Info },
    success: { alertVariant: "success", icon: CircleCheck },
    warning: { alertVariant: "warning", icon: TriangleAlert },
    danger: { alertVariant: "destructive", icon: OctagonAlert },
  };

export const APP_DIALOG_SIZE_CLASSES: Record<AppDialogSize, string> = {
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-2xl",
  // At least 80% of the screen in both directions
  screen: "min-h-[90dvh] min-w-[80vw] sm:max-w-[80vw]",
};

export const STATUS_TEXT_CLASSES: Record<StatusTone, string> = {
  neutral: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
};

export const CHART_TONE_COLORS: Record<ChartTone, string> = {
  neutral: "var(--chart-4)",
  success: "var(--success)",
  primary: "var(--primary)",
  warning: "var(--warning)",
  danger: "var(--destructive)",
};

export const LEFT_BORDER_TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "border-l-muted-foreground",
  success: "border-l-success",
  warning: "border-l-warning",
  danger: "border-l-destructive",
};

// The typed word has to match only when the dialog asks for one
export const getConfirmSchema = (confirmWord?: string) =>
  z.object({
    word: z.string().refine((word) => !confirmWord || word === confirmWord),
  });

export const EMPTY_VALUE = "–";

export const TABLE_DEFAULT_PAGE_SIZE = 10;

export const TABLE_ALIGN_CLASSES: Record<AppTableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

// Full class names, so Tailwind can find them when it scans this file
export const CARD_GRID_COLUMN_CLASSES: Record<
  CardGridProps["columns"],
  string
> = {
  2: "lg:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
};

export const STATUS_BADGE_VARIANTS = {
  neutral: "secondary",
  success: "success",
  warning: "warning",
  danger: "danger",
} as const satisfies Record<StatusTone, string>;

export const TIMELINE_DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
};
