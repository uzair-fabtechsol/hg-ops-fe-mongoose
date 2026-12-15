import type { JobDetailData } from "@/types/planner";

export const JOB_DETAILS: JobDetailData[] = [
  {
    ref: "LBS-48213",
    kind: "connect",
    address: "22 Park Lane, Leeds LS6 2AB",
    location: { lat: 53.817, lng: -1.571 },
    client: "Leeds Building Services",
    contract: "LBS-2026",
    priority: "7-day",
    deadline: "27 Oct 2026",
    created: "12 Oct 2026 by Planner A. Rahman",
    gang: "R2 · J. Patel / M. Evans",
    accessNotes: "Side gate, key safe 4417 (tenant at home after 4pm)",
    description:
      "Strip and re-slate the rear pitch, replace ridge tiles, renew lead flashing at the chimney and repair fascia and soffit.",
    value: 2840,
    connectStatus: "Acknowledged",
    hgStatus: { label: "HG-Ops: Completed", tone: "success" },
    reviewStatus: { label: "Awaiting review", tone: "warning" },
    stage: 3,
    contacts: [
      {
        label: "Client contact",
        value: "Property team, Leeds Building Services",
      },
      { label: "Phone / email", value: "0113 496 0182 / works@lbs.example" },
      { label: "Tenant on site", value: "Mr R. Ahmed · 07700 900441" },
    ],
    history: [
      {
        title: "20 Oct 16:10 · Correction by planner",
        description: "Added SOR RF-151 qty 4 (missed on tablet) · audited",
        tone: "warning",
      },
      {
        title: "20 Oct 15:42 · Visit 2 completed",
        description: "R2, 7h 37m on site, 6 photos · tablet",
      },
      {
        title: "20 Oct 08:05 · Visit 2 started",
        description: "R2, RAMS passed · tablet",
      },
      {
        title: "20 Oct 07:20 · Scaffold SC-0387 handed over",
        description: "Certificate and NASC sheet filed · Controller",
      },
      {
        title: "19 Oct · Variation LBS-48177 approved",
        description: "£1,240, source verified in Connect · Planner",
      },
      {
        title: "17 Oct · Scaffold requested and approved by client",
        description: "Raised against LBS-48213 · Planner",
      },
      {
        title: "16 Oct 11:20 · Visit 1: No access",
        description: "Follow-up created and re-allocated · Planner",
        tone: "danger",
      },
      {
        title: "16 Oct 09:40 · Visit 1 ended: No access",
        description: "Note: tenant away, ring ahead · tablet",
        tone: "danger",
      },
      {
        title: "13 Oct 08:05 · Allocated to gang R2",
        description: "Planner A. Rahman",
        tone: "warning",
      },
      {
        title: "12 Oct 09:30 · Job created from Connect",
        description: "Duplicate check passed · Planner A. Rahman",
      },
    ],
    visits: [
      {
        number: 2,
        date: "20 Oct 2026",
        gang: "R2",
        time: "08:05 to 15:42",
        outcome: { label: "Completed", tone: "success" },
        status: { label: "Awaiting review", tone: "warning" },
      },
      {
        number: 1,
        date: "16 Oct 2026",
        gang: "R2",
        time: "09:12 to 09:40",
        outcome: { label: "No access", tone: "warning" },
        status: { label: "Follow-up created", tone: "neutral" },
      },
    ],
    sorLines: [
      {
        code: "RF-114",
        description: "Strip and re-slate pitched roof, per m²",
        quantity: 38,
        rate: 48,
      },
      {
        code: "RF-122",
        description: "Replace ridge tiles, per m",
        quantity: 9,
        rate: 36,
      },
      {
        code: "RF-140",
        description: "Lead flashing renewal, per m",
        quantity: 8,
        rate: 62,
      },
      {
        code: "RF-151",
        description: "Fascia and soffit repair, per m",
        quantity: 4,
        rate: 49,
      },
    ],
    assets: [
      {
        asset: "Rear pitch (north slope)",
        size: "38 m²",
        condition: "Slipped and cracked slates, felt perished",
        workDone: "Stripped and re-slated",
        sor: "RF-114",
        photos: 4,
      },
      {
        asset: "Ridge line",
        size: "9 m",
        condition: "Cracked ridge tiles",
        workDone: "Ridge tiles replaced",
        sor: "RF-122",
        photos: 2,
      },
      {
        asset: "Chimney stack",
        size: "8 m flashing",
        condition: "Lead flashing perished",
        workDone: "Flashing renewed",
        sor: "RF-140",
        photos: 3,
      },
      {
        asset: "Fascia and soffit",
        size: "4 m",
        condition: "Rotten timber, left side",
        workDone: "Repaired",
        sor: "RF-151",
        photos: 1,
      },
      {
        asset: "Gutters",
        size: "Right side",
        condition: "Sound",
        workDone: "Checked, no work",
        sor: "–",
        photos: 0,
      },
    ],
    variations: [
      {
        ref: "LBS-48177",
        title: "Extra rotten battens",
        value: "£1,240",
        source: "Approved by client via Connect, source verified 19 Oct",
        status: { label: "Approved", tone: "success" },
      },
    ],
    scaffold: [
      {
        ref: "SC-0387",
        site: "22 Park Lane",
        detail:
          "Raised against LBS-48213 · client approved 17 Oct · handed over 20 Oct · £5,420",
        status: { label: "In use", tone: "success" },
      },
    ],
    documents: [
      {
        name: "Connect work order LBS-48213.pdf",
        detail: "Uploaded 12 Oct by Planner",
        size: "218 KB",
      },
      {
        name: "RAMS · 22 Park Lane.pdf",
        detail: "Reviewed 15 Oct",
        size: "1.1 MB",
      },
      {
        name: "Variation evidence LBS-48177.pdf",
        detail: "Attached 19 Oct, verified source",
        size: "340 KB",
      },
      {
        name: "Scaffold handover certificate SC-0387.pdf",
        detail: "Generated by Controller 20 Oct",
        size: "410 KB",
      },
      {
        name: "NASC compliance sheet SC-0387.pdf",
        detail: "Attached by Controller",
        size: "180 KB",
      },
    ],
    photoCount: 6,
    cost: {
      value: 2840,
      cost: 2010,
      rows: [
        { label: "Labour (2 operatives, 2 visits)", value: "£1,150" },
        { label: "Materials (supplier invoices allocated)", value: "£690" },
        { label: "Van and travel", value: "£170" },
      ],
    },
    operativeEvents: [
      {
        when: "16 Oct 09:12",
        who: "J. Patel (Leader)",
        action: "Start Job",
        detail: "Visit 1 started, visit clock for both",
        source: "Tablet",
      },
      {
        when: "16 Oct 09:15",
        who: "J. Patel",
        action: "RAMS completed",
        detail: "All questions passed, gate photo",
        source: "Tablet",
      },
      {
        when: "16 Oct 09:40",
        who: "J. Patel",
        action: "End Job: No access",
        detail: "Note: tenant away, ring ahead",
        source: "Tablet",
      },
      {
        when: "16 Oct 11:20",
        who: "Planner A. Rahman",
        action: "Follow-up created",
        detail: "Re-allocated to R2 for 20 Oct",
        source: "Office",
      },
      {
        when: "20 Oct 08:05",
        who: "J. Patel (Leader)",
        action: "Start Job",
        detail: "Visit 2 started, clock for J. Patel and M. Evans",
        source: "Tablet",
      },
      {
        when: "20 Oct 08:11",
        who: "J. Patel",
        action: "Before photos (3)",
        detail: "Front slope, ridge, gutter line",
        source: "Tablet",
      },
      {
        when: "20 Oct 09:30",
        who: "M. Evans",
        action: "Materials recorded",
        detail: "12 slates, 1 ridge",
        source: "Tablet",
      },
      {
        when: "20 Oct 15:20",
        who: "J. Patel",
        action: "After photos (3)",
        detail: "Front slope, ridge, flashing",
        source: "Tablet",
      },
      {
        when: "20 Oct 15:42",
        who: "J. Patel",
        action: "End Job: Completed",
        detail: "Both operatives stopped, 7h 37m on site",
        source: "Tablet",
      },
      {
        when: "20 Oct 16:10",
        who: "Planner A. Rahman",
        action: "Audited correction",
        detail: "Added SOR RF-151 qty 4. Reason: missed on tablet",
        source: "Office",
      },
    ],
    people: [
      { name: "J. Patel", role: "Leader", time: "7h 37m", visits: "2 visits" },
      {
        name: "M. Evans",
        role: "Operative",
        time: "7h 37m",
        visits: "2 visits",
      },
    ],
    connectChecklist: [
      {
        title: "Mark job complete against LBS-48213",
        detail:
          "Use the original Connect reference. Completion date 20 Oct 2026.",
      },
      {
        title: "Enter SOR lines completed",
        detail: "RF-114 x 38, RF-122 x 9, RF-140 x 8, RF-151 x 4",
      },
      {
        title: "Attach completion photos",
        detail: "6 photos from Visit 2 (download from visit detail)",
      },
      {
        title: "Record the variation LBS-48177 as approved",
        detail: "£1,240, approval source verified 19 Oct",
      },
      {
        title: "Link scaffold SC-0387 to the original reference",
        detail: "Handed over 20 Oct",
      },
      {
        title: "Add notes: no access on 16 Oct, resolved 20 Oct",
        detail: "Copy from the visit audit trail",
      },
    ],
    connectReference: [
      { label: "Original ref", value: "LBS-48213" },
      { label: "Client", value: "Leeds Building Services" },
      { label: "Gang", value: "R2" },
      { label: "Visit", value: "2 (20 Oct)" },
    ],
  },
  {
    ref: "PRV-0112",
    kind: "private",
    address: "41 Moor Rd, Leeds LS6 4PQ",
    location: { lat: 53.834, lng: -1.585 },
    client: "Mr D. Thornton (private)",
    contract: "Private, no contract",
    priority: "28-day",
    deadline: "3 Nov 2026 (target)",
    created: "14 Oct 2026 by Planner S. Bell",
    gang: "R4 · P. Ward / N. Ali",
    accessNotes: "Front access, customer at home",
    description:
      "Replace flat roof covering to the rear extension, new fascia and drip edge.",
    value: 5200,
    hgStatus: { label: "HG-Ops: Completed", tone: "success" },
    reviewStatus: { label: "Awaiting review", tone: "warning" },
    stage: 3,
    contacts: [
      { label: "Customer", value: "Mr D. Thornton" },
      {
        label: "Phone / email",
        value: "07700 900552 / d.thornton@example.com",
      },
      { label: "Customer reference", value: "None given" },
      {
        label: "Approval of the price",
        value:
          "Note: agreed £5,200 by phone with the office on 14 Oct 2026, 11:20",
      },
    ],
    history: [
      {
        title: "20 Oct 11:30 · Visit 1 completed",
        description: "R4, 3h 30m on site, 5 photos · tablet",
      },
      {
        title: "20 Oct 08:00 · Visit 1 started",
        description: "R4, RAMS passed · tablet",
      },
      {
        title: "16 Oct · Allocated to gang R4",
        description: "Planner S. Bell",
        tone: "warning",
      },
      {
        title: "14 Oct 11:30 · Customer approval recorded",
        description: "Note on the job · Planner S. Bell",
      },
      {
        title: "14 Oct 11:20 · Job created as private job",
        description: "Fixed price £5,200 · Planner S. Bell",
      },
    ],
    visits: [
      {
        number: 1,
        date: "20 Oct 2026",
        gang: "R4",
        time: "08:00 to 11:30",
        outcome: { label: "Completed", tone: "success" },
        status: { label: "Awaiting review", tone: "warning" },
      },
    ],
    sorLines: [],
    assets: [
      {
        asset: "Rear extension flat roof",
        size: "14 m²",
        condition: "Failed felt covering, ponding water",
        workDone: "Replaced with single-ply membrane",
        sor: "–",
        photos: 3,
      },
      {
        asset: "Fascia and drip edge",
        size: "12 m",
        condition: "Rotten timber",
        workDone: "Replaced",
        sor: "–",
        photos: 2,
      },
    ],
    variations: [],
    scaffold: [],
    documents: [
      {
        name: "Customer approval note",
        detail: "Recorded 14 Oct by Planner S. Bell",
        size: "Note",
      },
      {
        name: "Site photos (5)",
        detail: "Captured on tablet 20 Oct",
        size: "1.9 MB",
      },
    ],
    photoCount: 5,
    cost: {
      value: 5200,
      cost: 3840,
      rows: [
        { label: "Labour (2 operatives, 1 visit)", value: "£790" },
        { label: "Materials (supplier invoices allocated)", value: "£2,890" },
        { label: "Van and travel", value: "£160" },
      ],
    },
    operativeEvents: [
      {
        when: "20 Oct 08:00",
        who: "P. Ward (Leader)",
        action: "Start Job",
        detail: "Visit 1 started, clock for P. Ward and N. Ali",
        source: "Tablet",
      },
      {
        when: "20 Oct 08:12",
        who: "P. Ward",
        action: "RAMS completed",
        detail: "No critical failures",
        source: "Tablet",
      },
      {
        when: "20 Oct 08:20",
        who: "N. Ali",
        action: "Before photos (2)",
        detail: "Rear elevation, roof edge",
        source: "Tablet",
      },
      {
        when: "20 Oct 11:25",
        who: "P. Ward",
        action: "After photos (3)",
        detail: "Membrane, drip edge, fascia",
        source: "Tablet",
      },
      {
        when: "20 Oct 11:30",
        who: "P. Ward",
        action: "End Job: Completed",
        detail: "Both operatives stopped, 3h 30m on site",
        source: "Tablet",
      },
    ],
    people: [
      { name: "P. Ward", role: "Leader", time: "3h 30m", visits: "1 visit" },
      { name: "N. Ali", role: "Operative", time: "3h 30m", visits: "1 visit" },
    ],
    connectChecklist: [],
    connectReference: [],
  },
  {
    ref: "PRV-0113",
    kind: "private",
    address: "5 Beech Ave, Leeds LS8 2QP",
    location: { lat: 53.838, lng: -1.499 },
    client: "Mrs A. Hargreaves (private)",
    contract: "Private, no contract",
    priority: "28-day",
    deadline: "16 Nov 2026 (target)",
    created: "20 Oct 2026 by Planner A. Rahman",
    gang: "Not allocated yet",
    accessNotes: "Side access via driveway. Customer at home weekdays.",
    description:
      "Strip and re-tile rear pitch (about 38 m²), replace felt and battens, new ridge tiles.",
    value: 3100,
    hgStatus: { label: "HG-Ops: Unallocated", tone: "warning" },
    reviewStatus: { label: "Not started", tone: "neutral" },
    stage: 0,
    contacts: [
      { label: "Customer", value: "Mrs A. Hargreaves" },
      {
        label: "Phone / email",
        value: "07700 900123 / a.hargreaves@example.com",
      },
      { label: "Customer reference", value: "None given" },
      {
        label: "Approval of the price",
        value:
          "Note: agreed £3,100 by phone with the office on 19 Oct 2026, 14:10",
      },
    ],
    history: [
      {
        title: "20 Oct 09:05 · Customer approval recorded",
        description: "Note on the job · Planner A. Rahman",
      },
      {
        title: "20 Oct 09:00 · Job created as private job",
        description:
          "Fixed price £3,100, waiting for a gang · Planner A. Rahman",
      },
    ],
    visits: [],
    sorLines: [],
    assets: [],
    variations: [],
    scaffold: [],
    documents: [
      {
        name: "Customer approval note",
        detail: "Recorded 20 Oct by Planner A. Rahman",
        size: "Note",
      },
    ],
    photoCount: 0,
    cost: {
      value: 3100,
      cost: 0,
      rows: [
        {
          label:
            "No costs yet. Costs appear once the job has visits and invoices.",
          value: "£0",
        },
      ],
    },
    operativeEvents: [],
    people: [],
    connectChecklist: [],
    connectReference: [],
  },
];
