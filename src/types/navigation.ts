import type { LucideIcon } from "lucide-react";

export type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export type AppBrand = {
  title: string;
  subtitle: string;
};

export type AppUser = {
  name: string;
  subtitle: string;
};
