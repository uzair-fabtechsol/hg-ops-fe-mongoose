import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Link } from "react-router";

import { Spinner } from "@/components/ui/spinner";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[calc(var(--radius-sm)*0.7)] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1em]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "border-[color-mix(in_oklch,var(--destructive),white_35%)] text-destructive hover:bg-destructive/15 focus-visible:border-destructive focus-visible:ring-destructive/50",
        link: "text-primary-light underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        sm: "h-7 gap-1 rounded-[calc(var(--radius-sm)*0.5)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-10",
        "icon-xs": "size-6 in-data-[slot=button-group]:rounded-lg",
        "icon-sm": "size-7 in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
    loading?: boolean;
    // App path to open. Without it the button is a normal button.
    to?: string;
  };

// Icons and the spinner are sized in "em", so they always follow the button text size
const ICON_SLOT = "inline-flex items-center [&_svg]:size-[1em]";

function Button({
  className,
  variant = "default",
  size = "default",
  leftIcon,
  rightIcon,
  fullWidth = false,
  loading = false,
  to,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size, className }),
        fullWidth && "w-full",
      )}
      disabled={disabled || loading}
      // With "to" the button renders as a router link, so it keeps the same look
      {...(to ? { render: <Link to={to} />, nativeButton: false } : {})}
      {...props}
    >
      {/* While loading, the spinner replaces the left icon */}
      {loading ? (
        <span className={ICON_SLOT}>
          <Spinner />
        </span>
      ) : (
        leftIcon && <span className={ICON_SLOT}>{leftIcon}</span>
      )}
      {children}
      {rightIcon && <span className={ICON_SLOT}>{rightIcon}</span>}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants, type ButtonProps };
