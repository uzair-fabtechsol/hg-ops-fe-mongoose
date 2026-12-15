import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "cn";

const TONE_CLASSES = {
  default: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
};

function Progress({
  className,
  value,
  tone = "default",
  ...props
}: ProgressPrimitive.Root.Props & {
  // The colour of the filled part, for example "danger" for a level that is low
  tone?: keyof typeof TONE_CLASSES;
}) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn("w-full", className)}
      {...props}
    >
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn(
            "h-full rounded-full transition-all",
            TONE_CLASSES[tone],
          )}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
