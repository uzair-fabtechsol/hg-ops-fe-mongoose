// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { SENDER_SCHEMA } from "@/constants/notification";
import { SENDER } from "@/dummy-data/admin/notifications";
import type { SenderValues } from "@/types/admin";

// CMP CMP CMP
const NotificationSenderForm = () => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SenderValues>({
    resolver: zodResolver(SENDER_SCHEMA),
    defaultValues: SENDER,
  });

  // FUNCTIONS
  // TODO: save the sender settings through the API once the backend is available
  const onSubmit = () => {
    toast.add({
      type: "success",
      title: "Notification settings saved. Audited.",
    });
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Sender" icon={Mail}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInputField
            control={control}
            name="senderName"
            label="Sender name"
            error={errors.senderName?.message}
          />

          <FormInputField
            control={control}
            name="replyTo"
            label="Reply-to address"
            type="email"
            error={errors.replyTo?.message}
          />
        </div>

        <div>
          <Button type="submit">Save settings</Button>
        </div>
      </form>
    </SectionCard>
  );
};

export default NotificationSenderForm;
