// IMPORTS
import { useState } from "react";
import { useWatch } from "react-hook-form";

import FormSearchSelect from "@/components/common/FormSearchSelect";
import { PRIORITY_RULES_PER_PAGE } from "@/constants/priorityRule";
import { useGetPriorityRules } from "@/hooks/usePriorityRuleHook";
import type { JobPriorityRuleFieldProps } from "@/types/planner";

import PriorityRuleDetailsDialog from "./PriorityRuleDetailsDialog";
import RecordDetailsButton from "./RecordDetailsButton";

// The priority rule dropdown of a job form
// NOTE: pass the job while editing, so its chosen rule is named
// CMP
const JobPriorityRuleField = ({
  control,
  errors,
  job,
}: JobPriorityRuleFieldProps) => {
  // VARS
  const priorityRuleId = useWatch({ control, name: "priorityRuleId" });
  const [ruleSearch, setRuleSearch] = useState("");
  const [rulePage, setRulePage] = useState(1);
  const priorityRules = useGetPriorityRules({
    page: rulePage,
    limit: PRIORITY_RULES_PER_PAGE,
    search: ruleSearch || undefined,
  });
  const ruleOptions =
    priorityRules.data?.data.priorityRules.map(({ _id: id, title }) => ({
      value: id,
      label: title,
    })) ?? [];

  // FUNCTIONS
  // A new search starts again from the first page
  const handleRuleSearch = (value: string) => {
    setRuleSearch(value);
    setRulePage(1);
  };

  // JSX
  return (
    <FormSearchSelect
      initialOptions={
        job?.priorityRuleDetails
          ? [
              {
                value: job.priorityRuleDetails._id,
                label: job.priorityRuleDetails.title,
              },
            ]
          : []
      }
      control={control}
      name="priorityRuleId"
      label="Priority rule"
      placeholder="Choose the priority rule"
      searchPlaceholder="Search priority rules"
      options={ruleOptions}
      action={
        <RecordDetailsButton
          label="priority rule"
          isDisabled={!priorityRuleId}
          renderDialog={(onClose) => (
            <PriorityRuleDetailsDialog
              recordId={priorityRuleId}
              onClose={onClose}
            />
          )}
        />
      }
      onSearchChange={handleRuleSearch}
      page={rulePage}
      pageCount={priorityRules.data?.data.pagination.totalPages ?? 1}
      totalCount={priorityRules.data?.data.pagination.totalDocuments ?? 0}
      onPageChange={setRulePage}
      isLoading={priorityRules.isFetching}
      emptyText={
        priorityRules.isError
          ? "The priority rules could not be loaded"
          : "No priority rules found"
      }
      error={errors.priorityRuleId?.message}
    />
  );
};

export default JobPriorityRuleField;
