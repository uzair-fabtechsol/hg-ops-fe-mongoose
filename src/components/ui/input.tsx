import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

type InputProps = React.ComponentProps<"input"> & {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

function Input({ className, type, leftIcon, rightIcon, ...props }: InputProps) {
  const input = (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-[calc(var(--radius-sm)*0.7)] border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        leftIcon && "pl-9",
        rightIcon && "pr-9",
        className,
      )}
      {...props}
    />
  );

  // Without icons, render the bare input so existing usages are unchanged
  if (!leftIcon && !rightIcon) return input;

  // The wrapper uses the same text size classes as the input, and the icons are
  // sized in "em", so the icon size always follows the input text size.
  return (
    <div className="relative w-full text-base md:text-sm">
      {leftIcon && (
        <span className="pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 items-center text-muted-foreground [&_svg]:size-[1em]">
          {leftIcon}
        </span>
      )}
      {input}
      {rightIcon && (
        <span className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center text-muted-foreground [&_svg]:size-[1em]">
          {rightIcon}
        </span>
      )}
    </div>
  );
}

export { Input };
