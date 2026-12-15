// IMPORTS
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import {
  DialogFooter,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogDescription,
} from "@/components/ui/dialog";
import { APP_DIALOG_VARIANTS, APP_DIALOG_SIZE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { AppDialogProps } from "@/types/ui";

// The dialog of the whole app: a header and a footer that stay in place, and content that scrolls between them
// CMP
const AppDialog = ({
  open,
  onClose,
  title,
  description,
  variant = "default",
  icon,
  size = "md",
  children,
  footer,
  onSubmit,
  isLocked = false,
  isLoading = false,
}: AppDialogProps) => {
  // VARS
  const {
    icon: variantIcon,
    iconClassName,
    titleClassName,
    closeButtonClassName,
  } = APP_DIALOG_VARIANTS[variant];
  const Icon = icon ?? variantIcon;
  const showsCloseButton = !isLocked && !isLoading;

  const body = (
    <>
      {children && (
        // The negative margins keep the scrollbar at the edge, and leave room for focus rings. The children never shrink, so a tall one scrolls and is not squashed.
        <div className="-mx-4 -my-1 flex min-h-0 grow flex-col gap-4 overflow-y-auto px-4 py-1 *:shrink-0">
          {children}
        </div>
      )}
      {footer && <DialogFooter className="shrink-0">{footer}</DialogFooter>}
    </>
  );

  // FUNCTIONS
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen && !isLocked) onClose();
  };

  // JSX
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* NOTE: the close button comes after the content, so the first field still gets the focus */}
      <DialogContent
        showCloseButton={showsCloseButton}
        closeButtonClassName={closeButtonClassName}
        className={cn(
          "flex max-h-[80dvh] flex-col",
          APP_DIALOG_SIZE_CLASSES[size],
        )}
      >
        {isLoading ? (
          <>
            {/* Only the loader is seen. The title stays for screen readers. */}
            <DialogTitle className="sr-only">{title}</DialogTitle>
            <AppLoader />
          </>
        ) : (
          <>
            <DialogHeader
              className={cn(
                "shrink-0 flex-row items-start gap-3",
                // Keeps the text clear of the close button
                showsCloseButton && "pr-8",
              )}
            >
              {Icon && (
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-md",
                    iconClassName,
                  )}
                >
                  <AppIcon icon={Icon} inheritColor className="size-5" />
                </span>
              )}
              <div className="flex min-w-0 flex-col gap-1">
                <DialogTitle className={cn("leading-snug", titleClassName)}>
                  {title}
                </DialogTitle>
                {description && (
                  <DialogDescription>{description}</DialogDescription>
                )}
              </div>
            </DialogHeader>

            {onSubmit ? (
              <form
                onSubmit={onSubmit}
                noValidate
                className="flex min-h-0 grow flex-col gap-4"
              >
                {body}
              </form>
            ) : (
              body
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AppDialog;
