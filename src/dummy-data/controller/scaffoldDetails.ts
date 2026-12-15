import type { ScaffoldDetail } from "@/types/controller";

export const SCAFFOLD_DETAILS: ScaffoldDetail[] = [
  {
    scaffold: "SC-0387",
    client: "Leeds Building Services",
    type: "Erection",
    priority: "7-day",
    requestRef: "SCR-299",
    value: 5420,
    handedOverOn: "20 Oct",
    lastInspection: "20 Oct",
    holds: [],
    inspections: [
      {
        reportId: "SI-0409",
        by: "A. Walker",
        time: "20 Oct 11:30",
        status: "pass",
        hasTagPhoto: true,
        findings: "All checks OK.",
        isHandover: true,
      },
    ],
    previousInspections: [{ date: "20 Oct", by: "A. Walker", isPass: true }],
    history: [
      {
        title: "20 Oct 08:15 · Strike requested",
        description: "LBS-48213 closed on the gang tablet",
      },
      {
        title: "20 Oct 11:20 · Handed over",
        description: "Certificate and official NASC sheet filed",
        tone: "success",
      },
      {
        title: "19 Oct · Allocated to gang S1",
        description: "Scaff-Ops Controller",
      },
      {
        title: "17 Oct · Client approved the scaffold request",
        description: "Moved into Unallocated Scaffolding",
      },
    ],
    handover: {
      handedOverBy: "A. Walker (S1 lead)",
      handedOverAt: "20 Oct 2026, 11:20",
      receivedBy: "K. Reid, Leeds Building Services",
      loading: "General purpose",
      notes: "Access via side gate. Brick ties checked at all lifts.",
      photos: ["Front", "Ties", "Base"],
    },
  },
  {
    scaffold: "SC-0379",
    client: "Leeds Building Services",
    type: "Erection",
    priority: "28-day",
    value: 3180,
    billedIn: "WE-16-OCT-2026",
    handedOverOn: "12 Oct",
    lastInspection: "16 Oct",
    holds: [],
    inspections: [
      {
        reportId: "SI-0398",
        by: "P. Shaw",
        time: "16 Oct 09:10",
        status: "pass",
        hasTagPhoto: true,
      },
      {
        reportId: "SI-0391",
        by: "P. Shaw",
        time: "12 Oct 15:00",
        status: "pass",
        hasTagPhoto: true,
        isHandover: true,
      },
    ],
    previousInspections: [
      { date: "16 Oct", by: "P. Shaw", isPass: true },
      { date: "12 Oct", by: "P. Shaw", isPass: true },
    ],
    history: [
      {
        title: "20 Oct 08:15 · Strike authorised",
        description: "Gang S1 tablet shows Mark Dismantled",
        tone: "success",
      },
      {
        title: "19 Oct · Roofing complete, strike requested",
        description: "LBS-48102 closed on the gang tablet",
      },
      {
        title: "12 Oct · Handed over",
        description: "Certificate and official NASC sheet filed",
        tone: "success",
      },
    ],
  },
  {
    scaffold: "SC-0370",
    client: "Aire Housing",
    type: "Erection",
    priority: "7-day",
    value: 2640,
    handedOverOn: "6 Oct",
    lastInspection: "13 Oct",
    holds: [],
    inspections: [
      {
        reportId: "SI-0412",
        by: "R. Marsh",
        time: "20 Oct 10:05",
        status: "review",
        hasTagPhoto: true,
        findings: "Ledger bracing loose at lift 2. Toe board missing.",
      },
      {
        reportId: "SI-0401",
        by: "R. Marsh",
        time: "13 Oct 14:20",
        status: "pass",
        hasTagPhoto: true,
      },
    ],
    previousInspections: [
      { date: "13 Oct", by: "R. Marsh", isPass: true },
      { date: "6 Oct", by: "R. Marsh", isPass: true },
    ],
    history: [
      {
        title: "20 Oct 10:05 · Inspection report submitted",
        description: "SI-0412 waits for your review",
        tone: "warning",
      },
      {
        title: "6 Oct · Handed over",
        description: "Certificate and official NASC sheet filed",
        tone: "success",
      },
    ],
  },
  {
    scaffold: "SC-0385",
    client: "Aire Housing",
    type: "Erection",
    priority: "Deadline",
    value: 4100,
    holds: [],
    inspections: [],
    previousInspections: [],
    history: [
      {
        title: "20 Oct · Allocated to gang S1",
        description: "Booked for Tue 20 Oct",
      },
    ],
  },
];
