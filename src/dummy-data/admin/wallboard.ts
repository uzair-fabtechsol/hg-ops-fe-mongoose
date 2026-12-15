import type { WallboardPanel, WallboardValues } from "@/types/admin";

export const WALLBOARD_PANELS: WallboardPanel[] = [
  { title: "Gang status (R1 to R6)", isShown: true },
  { title: "Jobs today and overdue count", isShown: true },
  { title: "RAMS critical failures", isShown: true },
  { title: "Scaffold inspections due", isShown: true },
  { title: "Do Not Use scaffolds", isShown: true },
  { title: "Device status", isShown: false },
];

export const WALLBOARD_DISPLAY: WallboardValues = {
  refresh: "30 seconds",
  company: "Houston Group Roofing",
  theme: "Dark",
  rotate: "Off",
};

export const WALLBOARD_LOGIN = [
  { label: "Account", value: "wallboard@houstongroup.example" },
  { label: "Role", value: "Wallboard (read only)" },
  { label: "Signed in on", value: "1 device" },
  { label: "Last seen", value: "20 Oct, 09:14" },
];
