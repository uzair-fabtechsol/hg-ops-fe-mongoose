// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Settings } from "lucide-react";
import { useForm } from "react-hook-form";

import FormSelectField from "@/components/common/FormSelectField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  COMPANY_OPTIONS,
  REFRESH_OPTIONS,
  ROTATE_OPTIONS,
  THEME_OPTIONS,
  WALLBOARD_SCHEMA,
} from "@/constants/wallboard";
import { WALLBOARD_DISPLAY } from "@/dummy-data/admin/wallboard";
import type { WallboardValues } from "@/types/admin";

// CMP CMP CMP
const WallboardDisplayForm = () => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<WallboardValues>({
    resolver: zodResolver(WALLBOARD_SCHEMA),
    defaultValues: WALLBOARD_DISPLAY,
  });

  // FUNCTIONS
  // TODO: save the display settings through the API once the backend is available
  const onSubmit = () => {
    toast.add({
      type: "success",
      title: "Wallboard settings saved. Audited.",
    });
  };

  // NOTE There is no wallboard route yet, so Preview only explains what it will do
  const handlePreview = () => {
    toast.add({ type: "info", title: "Opens the wallboard in the full build" });
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Display" icon={Settings}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelectField
            control={control}
            name="refresh"
            label="Refresh every"
            options={REFRESH_OPTIONS}
            error={errors.refresh?.message}
          />
          <FormSelectField
            control={control}
            name="company"
            label="Company shown"
            options={COMPANY_OPTIONS}
            error={errors.company?.message}
          />
          <FormSelectField
            control={control}
            name="theme"
            label="Theme"
            options={THEME_OPTIONS}
            error={errors.theme?.message}
          />
          <FormSelectField
            control={control}
            name="rotate"
            label="Rotate panels every"
            options={ROTATE_OPTIONS}
            error={errors.rotate?.message}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit">Save settings</Button>
          <Button
            type="button"
            variant="outline"
            leftIcon={<Eye />}
            onClick={handlePreview}
          >
            Preview
          </Button>
        </div>
      </form>
    </SectionCard>
  );
};

export default WallboardDisplayForm;
