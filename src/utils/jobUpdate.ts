// IMPORTS
import type {
  CreateJobRequestBody,
  Job,
  UpdateJobRequestBody,
} from "@/response-types/jobResponseType";
import type { JobValues } from "@/types/planner";
import { penceToPounds } from "@/utils/format";

// HELPER FUNCTIONS
// A date input takes YYYY-MM-DD
const toInputValue = (date: string | null) => date?.slice(0, 10) ?? "";

// FUNCTION
export const getJobValues = (job: Job): JobValues => ({
  title: job.title,
  jobType: job.jobType,
  connectReference: job.connectReference ?? "",
  companyId: job.companyDetails?._id ?? "",
  clientId: job.clientDetails?._id ?? "",
  contractId: job.contractDetails?._id ?? "",
  address: job.address,
  location: job.location,
  priorityRuleId: job.priorityRuleDetails?._id ?? "",
  clientDueDate: toInputValue(job.clientDueDate),
  plannedDueDate: toInputValue(job.plannedDueDate),
  fixedPrice:
    job.fixedPriceInPence === null
      ? ""
      : String(penceToPounds(job.fixedPriceInPence)),
  reason: "",
});

// FUNCTION
// Only what changed is sent. A cleared date is sent as null.
export const getJobUpdateBody = (
  body: CreateJobRequestBody,
  job: Job,
): UpdateJobRequestBody => {
  const current = getJobValues(job);
  const update: UpdateJobRequestBody = {};

  if (body.jobType !== current.jobType) update.jobType = body.jobType;
  if (body.companyId !== current.companyId) update.companyId = body.companyId;
  if (body.clientId !== current.clientId) update.clientId = body.clientId;
  if (body.address !== current.address) update.address = body.address;
  if (
    body.location.lat !== job.location.lat ||
    body.location.lng !== job.location.lng
  ) {
    update.location = body.location;
  }
  if (body.priorityRuleId !== current.priorityRuleId) {
    update.priorityRuleId = body.priorityRuleId;
  }
  if ((body.clientDueDate ?? "") !== current.clientDueDate) {
    update.clientDueDate = body.clientDueDate ?? null;
  }
  if ((body.plannedDueDate ?? "") !== current.plannedDueDate) {
    update.plannedDueDate = body.plannedDueDate ?? null;
  }

  // The fields below belong to one source, so the other source never has them
  if (
    body.connectReference !== undefined &&
    body.connectReference !== current.connectReference
  ) {
    update.connectReference = body.connectReference;
  }
  if (body.contractId !== undefined && body.contractId !== current.contractId) {
    update.contractId = body.contractId;
  }
  if (
    body.fixedPrice !== undefined &&
    body.fixedPrice !== Number(current.fixedPrice)
  ) {
    update.fixedPrice = body.fixedPrice;
  }

  return update;
};
