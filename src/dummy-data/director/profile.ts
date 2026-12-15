import type { ProfileData } from "@/types/shared";

export const PROFILE: ProfileData = {
  fullName: "Director",
  email: "director@houstongroup.co.uk",
  mobile: "07700 900482",
  subtitle: "Both companies · Director",
  fixedNotification: {
    title: "Scaffold billing batch approval",
    description: "The only email directors receive. Cannot be turned off.",
  },
  defaultView: "group",
  viewOptions: [
    { value: "roofing", label: "Roofing" },
    { value: "scaffolding", label: "Scaffolding" },
    { value: "group", label: "Group" },
  ],
  language: "English (UK)",
  regionalSettings: "UK, GBP",
};
