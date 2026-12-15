import type { RamsCheckType, RamsQuestion } from "@/types/admin";

export const RAMS_TEMPLATE_VERSION = 7;

export const RAMS_QUESTIONS: Record<RamsCheckType, RamsQuestion[]> = {
  roofing: [
    {
      id: "q1",
      text: "Is the scaffold tagged green and handed over?",
      helpText: "Check the scaffold tag before climbing.",
      isCritical: true,
      photo: "scaffold-tag",
    },
    {
      id: "q2",
      text: "Edge protection and fall prevention in place?",
      helpText: "Guardrails complete on the working pitch.",
      isCritical: true,
      photo: "",
    },
    {
      id: "q3",
      text: "Overhead power lines clear of the work area?",
      helpText: "None within 6 m of scaffold.",
      isCritical: true,
      photo: "",
    },
    {
      id: "q4",
      text: "Asbestos risk checked on existing roof?",
      helpText: "Photo of the asbestos register or survey page.",
      isCritical: false,
      photo: "doc-register",
    },
    {
      id: "q5",
      text: "Public and tenant protection in place?",
      helpText: "Footpath barriers, tenant told of work hours.",
      isCritical: false,
      photo: "",
    },
    {
      id: "q6",
      text: "Weather suitable for roof work?",
      helpText: "Dry, wind below limit.",
      isCritical: false,
      photo: "",
    },
  ],
  scaffolding: [
    {
      id: "r1",
      text: "Is the site safe to work (no live hazards, overhead lines or open excavations)?",
      helpText: "",
      isCritical: true,
      photo: "",
    },
    {
      id: "r2",
      text: "Are base plates and sole boards sound on firm ground?",
      helpText: "",
      isCritical: true,
      photo: "",
    },
    {
      id: "r3",
      text: "Is the exclusion zone set up and the public protected?",
      helpText: "",
      isCritical: true,
      photo: "",
    },
    {
      id: "r4",
      text: "Have you read the scaffold design or strike plan for this job?",
      helpText: "",
      isCritical: false,
      photo: "",
    },
    {
      id: "r5",
      text: "Is all PPE worn and harnesses checked?",
      helpText: "",
      isCritical: true,
      photo: "",
    },
    {
      id: "r6",
      text: "Are tools and materials checked and free of defects?",
      helpText: "",
      isCritical: false,
      photo: "",
    },
  ],
};
