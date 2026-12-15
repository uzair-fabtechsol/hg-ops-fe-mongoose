// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Download, FileText } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import FormSelectField from "@/components/common/FormSelectField";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  EXPORT_COMPANY_OPTIONS,
  EXPORT_FORMAT_OPTIONS,
  EXPORT_SCHEMA,
} from "@/constants/retention";
import { EXPORT_DEFAULTS, PREVIOUS_EXPORT } from "@/dummy-data/admin/retention";
import type { ExportValues } from "@/types/admin";
import type { ItemsListItem } from "@/types/ui";

// CONSTANTS
const PREVIOUS_EXPORT_ITEMS: ItemsListItem[] = [
  {
    ...PREVIOUS_EXPORT,
    icon: FileText,
    action: { label: "Download" },
  },
];

// CMP CMP CMP
const FullDataExportCard = () => {
  // VARS
  const [isRequested, setIsRequested] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ExportValues>({
    resolver: zodResolver(EXPORT_SCHEMA),
    defaultValues: EXPORT_DEFAULTS,
  });

  // FUNCTIONS
  // TODO: request the export through the API once the backend is available
  const onSubmit = () => setIsRequested(true);

  // JSX JSX JSX
  return (
    <SectionCard title="Full data export" icon={Download}>
      <div className="flex flex-col gap-4">
        <p className="text-muted-foreground">
          Download all data in open formats: CSV for tables, JSON for records,
          original files for photos and PDFs.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelectField
              control={control}
              name="company"
              label="Company"
              options={EXPORT_COMPANY_OPTIONS}
              error={errors.company?.message}
            />
            <FormSelectField
              control={control}
              name="format"
              label="Format"
              options={EXPORT_FORMAT_OPTIONS}
              error={errors.format?.message}
            />
          </div>

          <div>
            <Button type="submit" leftIcon={<Download />}>
              Request full export
            </Button>
          </div>
        </form>

        {isRequested && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>Export requested.</b> It will appear below when it is ready.
              Logged in the audit log.
            </AlertDescription>
          </Alert>
        )}

        <ItemsList items={PREVIOUS_EXPORT_ITEMS} />
      </div>
    </SectionCard>
  );
};

export default FullDataExportCard;
