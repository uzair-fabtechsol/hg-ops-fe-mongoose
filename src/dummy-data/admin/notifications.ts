import type { NotificationSetting, SenderValues } from "@/types/admin";

export const NOTIFICATIONS: NotificationSetting[] = [
  {
    title: "Scaffold billing batch approval",
    description:
      "Email to both directors when the weekly batch is ready for approval.",
    recipients: "Both directors",
    timing: "Friday, when the batch is prepared",
    icon: "receipt",
  },
  {
    title: "Inspection reminder",
    description: "Reminder sent 3 days before a scaffold inspection is due.",
    recipients: "Scaff-Ops Controller, assigned inspector",
    timing: "3 days before due date",
    icon: "check",
  },
  {
    title: "RAMS critical-failure alert",
    description:
      "Immediate alert when a RAMS check is answered No to a critical question.",
    recipients: "Roofing Planner, Directors",
    timing: "Immediately",
    icon: "shield",
  },
  {
    title: "Monday supplier invoice task",
    description:
      "Weekly task prompting the planner to complete supplier invoices.",
    recipients: "Roofing Planner",
    timing: "Mondays, 08:00",
    icon: "receipt",
  },
];

export const SENDER: SenderValues = {
  senderName: "HG-Ops",
  replyTo: "office@houstongroup.example",
};
