import type { ScaffoldRequestDetail } from "@/types/planner";

export const SCAFFOLD_REQUESTS: ScaffoldRequestDetail[] = [
  {
    ref: "SCR-296",
    job: "LBS-48140",
    client: "Aire Housing",
    address: "3 Hill Rd, Leeds LS11",
    raisedBy: "Planner",
    location: "Front elevation, full roof",
    height: "9 m",
    width: "14 m",
    neededBy: "22 Oct",
    requirements: ["Full roof access", "Edge protection"],
    notes: "Level ground, access from the front.",
    photos: 2,
    status: "client",
    history: [
      {
        title: "20 Oct 10:05 · Sent to client for approval",
        description: "Planner reviewed the photos and details",
      },
      {
        title: "20 Oct 09:30 · Raised",
        description: "Planner, from the roofing job",
      },
    ],
  },
  {
    ref: "SCR-297",
    job: "LBS-48230",
    client: "Leeds Building Services",
    address: "Unit 3, Canal Rd, Leeds LS11",
    raisedBy: "Planner",
    location: "Gable end, north",
    height: "7 m",
    width: "4 m",
    neededBy: "21 Oct",
    requirements: ["Chimney or gable access"],
    notes: "",
    photos: 2,
    status: "client",
    history: [
      {
        title: "19 Oct 15:40 · Sent to client for approval",
        description: "Planner reviewed the photos and details",
      },
      {
        title: "19 Oct 14:55 · Raised",
        description: "Planner, from the roofing job",
      },
    ],
  },
  {
    ref: "SCR-298",
    job: "LBS-48195",
    client: "Aire Housing",
    address: "31 Oak St, Leeds LS9",
    raisedBy: "Planner",
    location: "Rear eaves",
    height: "6 m",
    width: "10 m",
    neededBy: "27 Oct",
    requirements: ["Edge protection", "Debris netting or sheeting"],
    notes: "Scaffold ties were reported missing on the last visit.",
    photos: 1,
    status: "planner",
    history: [
      {
        title: "20 Oct 11:15 · Raised",
        description: "Planner, from the roofing job",
      },
    ],
  },
  {
    ref: "SCR-299",
    job: "LBS-48244",
    client: "Leeds Building Services",
    address: "Unit 7, Mill Lane, Leeds LS11",
    raisedBy: "Planner",
    location: "Side elevation over the loading bay",
    height: "8 m",
    width: "9 m",
    neededBy: "26 Oct",
    requirements: ["Full roof access", "Loading bay"],
    notes: "Loading bay stays in use, keep a clear lane.",
    photos: 3,
    status: "approved",
    history: [
      {
        title: "20 Oct 08:40 · Client approved",
        description:
          "Approved by Sam Hughes via Connect status. Recorded by the planner",
        tone: "success",
      },
      {
        title: "18 Oct 16:20 · Sent to client for approval",
        description: "Planner reviewed the photos and details",
      },
      {
        title: "18 Oct 15:50 · Raised",
        description: "Planner, from the roofing job",
      },
    ],
  },
];
