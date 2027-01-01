// IMPORTS
import {
  Briefcase,
  CircleCheck,
  CirclePlus,
  Clock,
  Play,
  type LucideIcon,
} from "lucide-react";
import type { StyleSpecification } from "maplibre-gl";
import { z } from "zod";

import type {
  CreateJobRequestBody,
  JobLocation,
  JobSource,
  JobStats,
  JobType,
} from "@/response-types/jobResponseType";
import type { JobValues } from "@/types/planner";
import type { LocationMapStyle } from "@/types/ui";

// CONSTANTS
// Shown for a job that has no Connect reference
export const NO_REFERENCE_LABEL = "Private Job";

export const JOB_STAT_CARDS: {
  key: keyof JobStats;
  label: string;
  icon: LucideIcon;
  description: string;
}[] = [
  {
    key: "totalJobs",
    label: "Total",
    icon: Briefcase,
    description: "every job",
  },
  {
    key: "newJobs",
    label: "New",
    icon: CirclePlus,
    description: "waiting for a gang",
  },
  {
    key: "activeJobs",
    label: "Active",
    icon: Play,
    description: "allocated or in progress",
  },
  {
    key: "completedJobs",
    label: "Completed",
    icon: CircleCheck,
    description: "finished",
  },
  {
    key: "overdueJobs",
    label: "Overdue",
    icon: Clock,
    description: "past the due date",
  },
];

export const JOB_TYPE_OPTIONS: { value: JobType; label: string }[] = [
  { value: "roofing", label: "Roofing" },
  { value: "scaffolding", label: "Scaffolding" },
];

export const JOB_FORM_TEXT: Record<
  JobSource,
  { heading: string; description: string }
> = {
  connect: {
    heading: "New job from Connect",
    description: "Copy the work order from Connect.",
  },
  private: {
    heading: "New private job",
    description: "A job for a private customer at a fixed price.",
  },
};

export const JOB_LOCATION_MAP_STYLES: Record<
  LocationMapStyle,
  string | StyleSpecification
> = {
  liberty: "https://tiles.openfreemap.org/styles/liberty",
  bright: "https://tiles.openfreemap.org/styles/bright",
  positron: "https://tiles.openfreemap.org/styles/positron",
  satellite: {
    version: 8,
    sources: {
      "esri-world-imagery": {
        type: "raster",
        tiles: [
          "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
        attribution:
          "Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community",
      },
    },
    layers: [
      {
        id: "esri-world-imagery",
        type: "raster",
        source: "esri-world-imagery",
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
};

export const JOB_LOCATION_MAP_STYLE_OPTIONS: {
  value: LocationMapStyle;
  label: string;
}[] = [
  { value: "liberty", label: "Street" },
  { value: "bright", label: "Bright" },
  { value: "positron", label: "Light" },
  { value: "satellite", label: "Satellite" },
];

export const JOB_LOCATION_MAP_STYLE_ATTRIBUTIONS: Record<
  LocationMapStyle,
  string
> = {
  liberty:
    '<a href="https://openfreemap.org">OpenFreeMap</a> | <a href="https://openmaptiles.org/">OpenMapTiles</a> | <a href="https://www.openstreetmap.org/copyright">&copy; OpenStreetMap contributors</a>',
  bright:
    '<a href="https://openfreemap.org">OpenFreeMap</a> | <a href="https://openmaptiles.org/">OpenMapTiles</a> | <a href="https://www.openstreetmap.org/copyright">&copy; OpenStreetMap contributors</a>',
  positron:
    '<a href="https://openfreemap.org">OpenFreeMap</a> | <a href="https://openmaptiles.org/">OpenMapTiles</a> | <a href="https://www.openstreetmap.org/copyright">&copy; OpenStreetMap contributors</a>',
  satellite:
    '<a href="https://goto.arcgisonline.com/maps/World_Imagery">Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community</a>',
};
export const JOB_LOCATION_MAP_DEFAULT_CENTER: JobLocation = {
  lat: 54.5,
  lng: -3,
};
export const JOB_LOCATION_MAP_DEFAULT_ZOOM = 6;
export const JOB_LOCATION_MAP_BOUNDS: [JobLocation, JobLocation] = [
  { lat: 49.8, lng: -8.7 },
  { lat: 60.9, lng: 2.1 },
];

export const JOB_FORM_DEFAULT_VALUES: JobValues = {
  title: "",
  jobType: "roofing",
  connectReference: "",
  companyId: "",
  clientId: "",
  contractId: "",
  address: "",
  location: null,
  priorityRuleId: "",
  clientDueDate: "",
  plannedDueDate: "",
  fixedPrice: "",
  reason: "",
};

export const isPrice = (value: string) =>
  /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0;

// FUNCTION
// A Connect job and a private job need different fields. The result is the request body.
export const getJobSchema = (source: JobSource) =>
  z
    .object({
      title: z.string().trim().min(1, "Enter the title"),
      jobType: z.enum(["roofing", "scaffolding"]),
      connectReference: z.string().trim(),
      companyId: z.string().min(1, "Choose the company"),
      clientId: z.string().min(1, "Choose the client"),
      contractId: z.string(),
      address: z.string().trim().min(1, "Enter the address"),
      location: z
        .object({
          lat: z.number().min(-90).max(90),
          lng: z.number().min(-180).max(180),
        })
        .nullable()
        .refine(
          (location): location is JobLocation => location !== null,
          "Select a location on the map",
        ),
      priorityRuleId: z.string().min(1, "Choose the priority rule"),
      clientDueDate: z.string(),
      plannedDueDate: z.string(),
      fixedPrice: z.string().trim(),
      reason: z.string(),
    })
    .superRefine((values, context) => {
      const {
        connectReference,
        contractId,
        clientDueDate,
        plannedDueDate,
        fixedPrice,
      } = values;
      const addIssue = (path: keyof JobValues, message: string) =>
        context.addIssue({ code: "custom", path: [path], message });

      if (source === "connect") {
        if (!connectReference) {
          addIssue("connectReference", "Enter the Connect reference");
        }
        if (!contractId) {
          addIssue("contractId", "Choose the contract");
        }
        if (!clientDueDate) {
          addIssue("clientDueDate", "Choose the client due date");
        }
      }

      if (source === "private" && !isPrice(fixedPrice)) {
        addIssue("fixedPrice", "Enter pounds above 0, with at most 2 decimals");
      }

      // NOTE: both dates are YYYY-MM-DD, so comparing the strings compares the days
      if (clientDueDate && plannedDueDate && plannedDueDate > clientDueDate) {
        addIssue(
          "plannedDueDate",
          "The planned due date cannot be after the client due date",
        );
      }
    })
    // NOTE: the API rejects empty values, and fields that do not belong to the source
    .transform((values): CreateJobRequestBody => ({
      title: values.title,
      jobType: values.jobType,
      source,
      companyId: values.companyId,
      clientId: values.clientId,
      address: values.address,
      location: values.location,
      priorityRuleId: values.priorityRuleId,
      connectReference:
        source === "connect" ? values.connectReference : undefined,
      contractId: source === "connect" ? values.contractId : undefined,
      clientDueDate: values.clientDueDate || undefined,
      plannedDueDate: values.plannedDueDate || undefined,
      fixedPrice: source === "private" ? Number(values.fixedPrice) : undefined,
    }));
