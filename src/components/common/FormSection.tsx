// IMPORTS
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FormSectionProps } from "@/types/ui";

// Card for one numbered part of a long form
// CMP
const FormSection = ({ number, title, children }: FormSectionProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Card className="rounded-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-semibold">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary-light/15 text-sm font-bold text-primary">
            {number}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
};

export default FormSection;
