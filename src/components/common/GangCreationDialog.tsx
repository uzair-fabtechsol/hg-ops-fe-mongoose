// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Users } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppStepper from "@/components/common/AppStepper";
import FormCardSelectField from "@/components/common/FormCardSelectField";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSelectField from "@/components/common/FormSelectField";
import GangLimitsCard from "@/components/common/GangLimitsCard";
import GangPreview from "@/components/common/GangPreview";
import {
  GANG_CREATION_DEFAULT_VALUES,
  GANG_CREATION_SCHEMA,
  GANG_CREATION_STATUS_OPTIONS,
  GANG_CREATION_STEP_FIELDS,
  GANG_CREATION_STEPS,
  GANG_OPERATIVE_ROLES,
  GANG_TYPE_OPTIONS,
  GANG_USERS_PER_PAGE,
} from "@/constants/gang";
import { COMPANIES_PER_PAGE } from "@/constants/user";
import { useCreateGang } from "@/hooks/gangHooks";
import { useGetCompanies, useGetCompanyDetails } from "@/hooks/useCompanyHook";
import { useGetRoofingGangSetting } from "@/hooks/useRoofingGangSettingHook";
import { useGetScaffoldingGangSetting } from "@/hooks/useScaffoldingGangSettingHook";
import { useGetUsers } from "@/hooks/useUserHook";
import { cn } from "@/lib/utils";
import type { User } from "@/response-types/userResponseType";
import type {
  GangCreationDialogProps,
  GangCreationProblem,
  GangCreationValues,
  GangPeopleSummary,
  SaveGangSettingBody,
} from "@/types/gang";
import type { FormCardOption } from "@/types/ui";

// HELPER FUNCTIONS
const getOptionLabel = (
  options: { value: string; label: string }[],
  value: string,
) => options.find((option) => option.value === value)?.label ?? value;

const toUserOption = ({
  _id: id,
  fullName,
  employeeId,
  email,
}: User): FormCardOption => ({
  value: id,
  label: fullName,
  description: employeeId ? `Employee ID ${employeeId}` : (email ?? "–"),
});

// The same size rules as the server. The people are counted only from the operatives step on, where they can be changed.
const getGangProblem = (
  typeLabel: string,
  setting: SaveGangSettingBody | undefined,
  hasSettingFailed: boolean,
  totalMembers: number,
  checksSize: boolean,
): GangCreationProblem | null => {
  if (!setting) {
    return hasSettingFailed
      ? { title: "The gang setting could not be loaded" }
      : {
          title: `${typeLabel} gang setting not found`,
          description: "Save it in Gang settings before creating a gang.",
        };
  }

  if (!checksSize) return null;

  const { maxMembersPerGang, understaffedThreshold } = setting;

  if (totalMembers > maxMembersPerGang) {
    return {
      title: "Too many people in this gang",
      description: `At most ${maxMembersPerGang}, the leader included.`,
    };
  }

  if (totalMembers < understaffedThreshold) {
    return {
      title: "Not enough people in this gang",
      description: `At least ${understaffedThreshold}, the leader included.`,
    };
  }

  return null;
};

// NOTE: the leader is always one of the people
const getPeopleSummary = (
  operatives: number,
  { maxMembersPerGang, understaffedThreshold }: SaveGangSettingBody,
): GangPeopleSummary => {
  const total = operatives + 1;
  const title = `${total} of ${maxMembersPerGang} people chosen`;
  const people = `1 leader + ${operatives} ${operatives === 1 ? "operative" : "operatives"}.`;

  if (total < understaffedThreshold) {
    return {
      title,
      description: `${people} Choose at least ${understaffedThreshold - total} more.`,
    };
  }

  if (total > maxMembersPerGang) {
    return {
      title,
      description: `${people} Remove at least ${total - maxMembersPerGang}.`,
    };
  }

  return {
    title,
    description:
      total === maxMembersPerGang
        ? `${people} The gang is full.`
        : `${people} You can add up to ${maxMembersPerGang - total} more.`,
  };
};

// Multi step form that creates a gang. All the steps are one form.
// CMP
const GangCreationDialog = ({
  open,
  onClose,
  typeOptions = GANG_TYPE_OPTIONS,
}: GangCreationDialogProps) => {
  // VARS
  // Index of the step on screen
  const [currentStep, setCurrentStep] = useState(0);
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === GANG_CREATION_STEPS.length - 1;

  const {
    control,
    handleSubmit,
    reset,
    trigger,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<GangCreationValues>({
    resolver: zodResolver(GANG_CREATION_SCHEMA),
    defaultValues: GANG_CREATION_DEFAULT_VALUES,
  });

  const [gangCode, type, companyId, status, gangLeaderId, gangMemberIds] =
    useWatch({
      control,
      name: [
        "gangCode",
        "type",
        "companyId",
        "status",
        "gangLeaderId",
        "gangMemberIds",
      ],
    });
  const typeLabel = getOptionLabel(GANG_TYPE_OPTIONS, type);
  const isLeaderStep = currentStep === 1;
  const isMembersStep = currentStep === 2;

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies(
    {
      type,
      page: companyPage,
      limit: COMPANIES_PER_PAGE,
      search: companySearch || undefined,
    },
    { enabled: open },
  );
  const companyOptions = companies.isPlaceholderData
    ? []
    : (companies.data?.data.companies.map(
        ({ _id: id, registeredBusinessName }) => ({
          value: id,
          label: registeredBusinessName,
        }),
      ) ?? []);

  // The leader and the members are chosen from the same list: the active operatives of the company who fit the gang type
  const [usersPage, setUsersPage] = useState(1);
  const users = useGetUsers(
    {
      roles: GANG_OPERATIVE_ROLES[type],
      companyId,
      accountStatus: "active",
      page: usersPage,
      limit: GANG_USERS_PER_PAGE,
    },
    { enabled: open && (isLeaderStep || isMembersStep) && Boolean(companyId) },
  );
  const userOptions = users.data?.data.users.map(toUserOption) ?? [];
  const usersPageCount = users.data?.data.pagination.totalPages ?? 1;

  // The cards chosen so far, kept so their names stay known on any page and in the preview
  const [chosenOptions, setChosenOptions] = useState<
    Record<string, FormCardOption>
  >({});
  const leaderOptions = chosenOptions[gangLeaderId]
    ? [chosenOptions[gangLeaderId]]
    : [];
  const memberOptions = gangMemberIds.flatMap((id) => chosenOptions[id] ?? []);

  const roofing = useGetRoofingGangSetting({ enabled: open });
  const scaffolding = useGetScaffoldingGangSetting({ enabled: open });
  const settingQuery = type === "roofing" ? roofing : scaffolding;
  // NOTE: the data is null until the first save
  const setting =
    type === "roofing"
      ? roofing.data?.data?.roofingGangSetting
      : scaffolding.data?.data?.scaffoldingGangSetting;
  const totalMembers = (gangLeaderId ? 1 : 0) + gangMemberIds.length;
  // The leader takes one of the places
  const maxOtherMembers = setting ? setting.maxMembersPerGang - 1 : 0;
  const problem = settingQuery.isLoading
    ? null
    : getGangProblem(
        typeLabel,
        setting,
        settingQuery.isError,
        totalMembers,
        currentStep >= 2,
      );
  const isBlocked = settingQuery.isLoading || problem !== null;

  const companyDetails = useGetCompanyDetails(isLastStep ? companyId : "");
  const companyName =
    companyDetails.data?.data.company.registeredBusinessName ??
    (companyDetails.isError ? "Could not be loaded" : "Loading…");

  const { mutate: createGang, isPending: isCreating } = useCreateGang();

  // FUNCTIONS
  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    // A new search starts again from the first page
    setCompanyPage(1);
  };

  // NOTE: the chosen people belong to one company and one gang type, so a change of either removes them
  const clearPeople = () => {
    setValue("gangLeaderId", "");
    setValue("gangMemberIds", []);
    clearErrors(["gangLeaderId", "gangMemberIds"]);
    setChosenOptions({});
    setUsersPage(1);
  };

  const handleTypeChange = (value: string) => {
    if (value === type) return;

    clearPeople();
    setValue("companyId", "");
    clearErrors("companyId");
    handleCompanySearch("");
  };

  const handleCompanyChange = (value: string) => {
    if (value !== companyId) clearPeople();
  };

  const rememberOption = (option: FormCardOption) =>
    setChosenOptions((options) => ({ ...options, [option.value]: option }));

  const handleLeaderSelect = (option: FormCardOption) => {
    rememberOption(option);
    clearErrors("gangLeaderId");
    // A member who becomes the leader is no longer one of the other members
    setValue(
      "gangMemberIds",
      gangMemberIds.filter((id) => id !== option.value),
    );
  };

  const handlePrevious = () => setCurrentStep(currentStep - 1);

  // Moves on only when the fields of this step are valid
  const handleNext = async () => {
    if (isBlocked) return;

    const isStepValid = await trigger(GANG_CREATION_STEP_FIELDS[currentStep]);
    if (isStepValid) setCurrentStep(currentStep + 1);
  };

  // NOTE: Enter in a field sends the form on any step. Before the last one it only means "Next".
  const handleEarlySubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleNext();
  };

  const handleValidSubmit = (values: GangCreationValues) => {
    if (isBlocked || isCreating) return;

    // After a failure the dialog stays open, so any step can be corrected
    createGang(values, { onSuccess: handleClose });
  };

  // The next opening starts again with an empty form on the first step
  const handleClose = () => {
    reset(GANG_CREATION_DEFAULT_VALUES);
    setCurrentStep(0);
    handleCompanySearch("");
    setChosenOptions({});
    setUsersPage(1);
    onClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      size="screen"
      icon={Users}
      title="Create gang"
      description="Add a new gang in four steps."
      onSubmit={
        isLastStep ? handleSubmit(handleValidSubmit) : handleEarlySubmit
      }
      isLocked={isCreating}
      footer={
        isLastStep && (
          <AppButton type="submit" loading={isCreating} disabled={isBlocked}>
            Create Gang
          </AppButton>
        )
      }
    >
      <AppStepper
        steps={GANG_CREATION_STEPS}
        currentStep={currentStep}
        isPreviousDisabled={isFirstStep || isCreating}
        isNextDisabled={isLastStep || isBlocked}
        onPrevious={handlePrevious}
        onNext={handleNext}
      >
        {/* NOTE: hidden, not removed, so the company list keeps the name of the chosen company */}
        <div
          hidden={!isFirstStep}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <FormInputField
            control={control}
            name="gangCode"
            label="Gang code"
            placeholder="e.g. R-01"
            error={errors.gangCode?.message}
          />

          <FormSelectField
            control={control}
            name="type"
            label="Type"
            options={typeOptions}
            onChange={handleTypeChange}
            error={errors.type?.message}
          />

          <FormSearchSelect
            control={control}
            name="companyId"
            label="Company"
            placeholder="Choose the company"
            searchPlaceholder="Search companies"
            options={companyOptions}
            onChange={handleCompanyChange}
            onSearchChange={handleCompanySearch}
            page={companyPage}
            pageCount={companies.data?.data.pagination.totalPages ?? 1}
            totalCount={companies.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setCompanyPage}
            isLoading={companies.isFetching}
            emptyText={
              companies.isError
                ? "The companies could not be loaded"
                : "No companies found"
            }
            error={errors.companyId?.message}
          />

          <FormSelectField
            control={control}
            name="status"
            label="Status"
            options={GANG_CREATION_STATUS_OPTIONS}
            error={errors.status?.message}
          />
        </div>
        {/* The limits of both types while the type is chosen, then only those of the chosen one */}
        {isFirstStep && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <GangLimitsCard
              title="Roofing gang limits"
              setting={roofing.data?.data?.roofingGangSetting}
              isLoading={roofing.isLoading}
              hasFailed={roofing.isError}
              isSelected={type === "roofing"}
            />
            <GangLimitsCard
              title="Scaffolding gang limits"
              setting={scaffolding.data?.data?.scaffoldingGangSetting}
              isLoading={scaffolding.isLoading}
              hasFailed={scaffolding.isError}
              isSelected={type === "scaffolding"}
            />
          </div>
        )}

        {(isLeaderStep || isMembersStep) && (
          // On the operatives step the summary sits beside the limits, to save height
          <div
            className={cn(
              "mb-4 grid grid-cols-1 gap-4",
              isMembersStep && setting && "sm:grid-cols-2",
            )}
          >
            <GangLimitsCard
              title={`${typeLabel} gang limits`}
              setting={setting}
              isLoading={settingQuery.isLoading}
              hasFailed={settingQuery.isError}
            />
            {isMembersStep && setting && (
              <AppAlert
                variant="warning"
                {...getPeopleSummary(gangMemberIds.length, setting)}
              />
            )}
          </div>
        )}

        {isLeaderStep && (
          <FormCardSelectField
            control={control}
            name="gangLeaderId"
            label="Gang leader"
            options={userOptions}
            selectedOptions={leaderOptions}
            onSelect={handleLeaderSelect}
            page={usersPage}
            pageCount={usersPageCount}
            onPageChange={setUsersPage}
            isLoading={users.isLoading}
            isStale={users.isPlaceholderData}
            emptyText={
              users.isError
                ? "The operatives could not be loaded"
                : "This company has no active operatives for this gang type"
            }
            error={errors.gangLeaderId?.message}
          />
        )}

        {isMembersStep && (
          <FormCardSelectField
            control={control}
            name="gangMemberIds"
            label="Operatives"
            isMultiple
            maxSelected={maxOtherMembers}
            options={userOptions.filter(({ value }) => value !== gangLeaderId)}
            selectedOptions={memberOptions}
            onSelect={rememberOption}
            page={usersPage}
            pageCount={usersPageCount}
            onPageChange={setUsersPage}
            isLoading={users.isLoading}
            isStale={users.isPlaceholderData}
            emptyText={
              users.isError
                ? "The operatives could not be loaded"
                : "No other operatives on this page"
            }
            error={errors.gangMemberIds?.message}
          />
        )}

        {isLastStep && (
          <GangPreview
            gangCode={gangCode.trim()}
            typeLabel={typeLabel}
            companyName={companyName}
            status={{
              label: getOptionLabel(GANG_CREATION_STATUS_OPTIONS, status),
              tone: status === "active" ? "success" : "danger",
            }}
            leader={leaderOptions[0]}
            operatives={memberOptions}
            peopleCount={
              setting
                ? `${totalMembers} of ${setting.maxMembersPerGang}`
                : String(totalMembers)
            }
          />
        )}

        {/* On the operatives step the summary above already says what is wrong with the size */}
        {problem && !(isMembersStep && setting) && (
          <div className="mt-4">
            <AppAlert variant="warning" {...problem} />
          </div>
        )}
      </AppStepper>
    </AppDialog>
  );
};

export default GangCreationDialog;
