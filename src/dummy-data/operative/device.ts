import type { DeviceSetting } from "@/types/operative";

export const INSTALL_STEPS = [
  "Open the share menu in the browser",
  "Choose Add to Home Screen",
  "Open HG-Ops from the home screen icon",
];

export const DEVICE_SETTINGS: DeviceSetting[] = [
  {
    id: "keep-awake",
    title: "Keep screen awake on site",
    description: "Stops the tablet locking while you work",
    isOn: true,
  },
  {
    id: "large-text",
    title: "Large text",
    description: "Easier to read in sunlight",
    isOn: false,
  },
];

export const DEVICE_INFO = [
  { label: "Signed in as", value: "M. Evans (Gang R2)" },
  { label: "Version", value: "1.0 (sample)" },
];
