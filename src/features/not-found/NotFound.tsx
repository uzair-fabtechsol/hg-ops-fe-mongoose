import { Button } from "@/components/ui/button";

// CMP CMP CMP
const NotFound = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-7xl font-bold tracking-tight text-primary-light">
        404
      </p>
      <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="max-w-md text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button to="/auth/signin" size="lg">
        Back to sign in
      </Button>
    </div>
  );
};

export default NotFound;
