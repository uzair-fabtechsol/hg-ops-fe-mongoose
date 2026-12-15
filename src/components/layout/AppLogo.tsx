import { cn } from "@/lib/utils";

type AppLogoProps = {
  className?: string;
};

// CMP CMP CMP
const AppLogo = ({ className }: AppLogoProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div
      className={cn(
        "size-10 shrink-0 rounded-md border border-white/50 bg-white bg-[url(/logo-hg.png)] bg-[length:84%] bg-center bg-no-repeat shadow-sm",
        className,
      )}
    />
  );
};

export default AppLogo;
