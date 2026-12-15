// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock } from "lucide-react";
import { useForm } from "react-hook-form";

import FormSelectField from "@/components/common/FormSelectField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  AUDIT_LOG_OPTIONS,
  DISABLED_USER_OPTIONS,
  GPS_OPTIONS,
  INSPECTION_OPTIONS,
  JOB_RECORD_OPTIONS,
  PHOTO_OPTIONS,
  RETENTION_SCHEMA,
} from "@/constants/retention";
import { RETENTION_DEFAULTS } from "@/dummy-data/admin/retention";
import type { RetentionValues } from "@/types/admin";

// CMP CMP CMP
const RetentionPeriodsForm = () => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RetentionValues>({
    resolver: zodResolver(RETENTION_SCHEMA),
    defaultValues: RETENTION_DEFAULTS,
  });

  // FUNCTIONS
  // TODO: save the retention periods through the API once the backend is available
  const onSubmit = () => {
    toast.add({
      type: "success",
      title: "Retention settings saved. Audited.",
    });
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Retention periods" icon={Clock}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelectField
            control={control}
            name="jobRecords"
            label="Job records"
            options={JOB_RECORD_OPTIONS}
            error={errors.jobRecords?.message}
          />
          <FormSelectField
            control={control}
            name="inspections"
            label="Scaffold inspection records"
            options={INSPECTION_OPTIONS}
            error={errors.inspections?.message}
          />
          <FormSelectField
            control={control}
            name="photos"
            label="Photos and attachments"
            options={PHOTO_OPTIONS}
            error={errors.photos?.message}
          />
          <FormSelectField
            control={control}
            name="auditLog"
            label="Audit log"
            options={AUDIT_LOG_OPTIONS}
            error={errors.auditLog?.message}
          />
          <FormSelectField
            control={control}
            name="disabledUsers"
            label="Disabled user accounts"
            options={DISABLED_USER_OPTIONS}
            error={errors.disabledUsers?.message}
          />
          <FormSelectField
            control={control}
            name="gpsData"
            label="GPS visit data"
            options={GPS_OPTIONS}
            error={errors.gpsData?.message}
          />
        </div>

        <div>
          <Button type="submit">Save retention settings</Button>
        </div>
      </form>
    </SectionCard>
  );
};

export default RetentionPeriodsForm;
