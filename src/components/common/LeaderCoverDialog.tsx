// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CalendarDays,
  House,
  Info,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppStepper from "@/components/common/AppStepper";
import CardGrid from "@/components/common/CardGrid";
import FormCardSelectField from "@/components/common/FormCardSelectField";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import GangRoster from "@/components/common/GangRoster";
import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  GANG_OPERATIVE_ROLES,
  GANG_TYPE_OPTIONS,
  GANG_USERS_PER_PAGE,
  LEADER_COVER_SCHEMA,
  LEADER_COVER_STATUS_OPTIONS,
  LEADER_COVER_STEP_FIELDS,
  LEADER_COVER_STEPS,
} from "@/constants/gang";
import { useUpdateGangLeaderCover } from "@/hooks/gangHooks";
import { useGetUsers } from "@/hooks/useUserHook";
import type { GangAssignment } from "@/response-types/gangResponseType";
import type { User } from "@/response-types/userResponseType";
import type {
  LeaderCoverDialogProps,
  LeaderCoverOutput,
  LeaderCoverValues,
} from "@/types/gang";
import type { FormCardOption } from "@/types/ui";
import { getUtcToday } from "@/utils/date";
import { formatUtcDate, getInitials } from "@/utils/format";

// HELPER FUNCTIONS
// The first end date allowed: the day after the start, and never before today
const getFirstEndDate = (startDate: string) => {
  const today = getUtcToday();
  if (!startDate) return today;

  const nextDay = new Date(`${startDate}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const dayAfterStart = nextDay.toISOString().slice(0, 10);

  return dayAfterStart > today ? dayAfterStart : today;
};

// The form starts with the saved cover. A present leader starts as "covered", because that is what changes.
const getFormValues = ({
  coverStatus,
  coverReason,
  coverStartDate,
  coverEndDate,
  coverUserDetails,
}: GangAssignment): LeaderCoverValues => {
  const today = getUtcToday();
  const endDate = coverEndDate?.slice(0, 10) ?? "";

  return {
    coverStatus: coverStatus === "present" ? "covered" : coverStatus,
    coverReason: coverReason ?? "",
    coverStartDate: coverStartDate?.slice(0, 10) ?? today,
    // An end date that has passed cannot be sent again
    coverEndDate: endDate < today ? "" : endDate,
    coverUserId: coverUserDetails?._id ?? "",
  };
};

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

// Multi step form that updates the cover of the leader of one gang. All the steps are one form.
// CMP
const LeaderCoverDialog = ({ gang, open, onClose }: LeaderCoverDialogProps) => {
  // VARS
  const [currentStep, setCurrentStep] = useState(0);
  const isFirstStep = currentStep === 0;
  const isCoverStep = currentStep === 1;
  const isLastStep = currentStep === LEADER_COVER_STEPS.length - 1;

  const {
    control,
    handleSubmit,
    reset,
    trigger,
    formState: { errors },
  } = useForm<LeaderCoverValues, unknown, LeaderCoverOutput>({
    resolver: zodResolver(LEADER_COVER_SCHEMA),
    // NOTE: "values", so the form follows the saved cover when the gang is loaded again
    values: getFormValues(gang.gangLeader),
  });

  const [coverStatus, coverStartDate, coverEndDate, coverUserId, coverReason] =
    useWatch({
      control,
      name: [
        "coverStatus",
        "coverStartDate",
        "coverEndDate",
        "coverUserId",
        "coverReason",
      ],
    });
  const isPresent = coverStatus === "present";
  const isCovered = coverStatus === "covered";
  const isAway = !isPresent;

  // present: submit on step 1. uncovered: skip step 2, go step 1 → 3. covered: all 3 steps.
  const skipsCoverStep = isPresent || !isCovered;

  // The IDs of the leader and all current members — they cannot cover the leader
  const ineligibleIds = new Set([
    gang.gangLeader.userDetails?._id,
    ...gang.gangMembers.map((m) => m.userDetails?._id),
  ]);

  const [usersPage, setUsersPage] = useState(1);
  const users = useGetUsers(
    {
      roles: GANG_OPERATIVE_ROLES[gang.type],
      companyId: gang.companyDetails?._id,
      accountStatus: "active",
      page: usersPage,
      limit: GANG_USERS_PER_PAGE,
    },
    { enabled: open && isCoverStep && isCovered },
  );
  // Filter out the leader and all current gang members
  const coverOptions = (users.data?.data.users ?? [])
    .filter(({ _id: id }) => !ineligibleIds.has(id))
    .map(toUserOption);
  const usersPageCount = users.data?.data.pagination.totalPages ?? 1;

  // Keep the chosen option so its label stays visible across pages
  const [chosenCoverOption, setChosenCoverOption] = useState<
    FormCardOption | undefined
  >();
  const selectedCoverOptions = chosenCoverOption
    ? [chosenCoverOption]
    : coverUserId
      ? [
          {
            value: coverUserId,
            label: gang.gangLeader.coverUserDetails?.fullName ?? coverUserId,
            description: "",
          },
        ]
      : [];

  const { mutate: updateLeaderCover, isPending } = useUpdateGangLeaderCover();

  // FUNCTIONS
  const handlePrevious = () => setCurrentStep(currentStep - 1);

  // Moves on only when the fields of this step are valid
  const handleNext = async () => {
    const isStepValid = await trigger(LEADER_COVER_STEP_FIELDS[currentStep]);
    if (isStepValid) setCurrentStep(currentStep + 1);
  };

  // NOTE: Enter in a field sends the form on any step. Before the last one it only means "Next".
  const handleEarlySubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleNext();
  };

  const handleValidSubmit = (body: LeaderCoverOutput) => {
    updateLeaderCover({ gangId: gang._id, body }, { onSuccess: handleClose });
  };

  // The next opening starts again with the saved cover on the first step
  const handleClose = () => {
    reset();
    setCurrentStep(0);
    setUsersPage(1);
    setChosenCoverOption(undefined);
    onClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      size="screen"
      icon={UserRoundCheck}
      title="Leader cover"
      description={`Gang ${gang.gangCode}`}
      onSubmit={
        isLastStep || (isFirstStep && skipsCoverStep)
          ? handleSubmit(handleValidSubmit)
          : handleEarlySubmit
      }
      footer={
        (isLastStep || (isFirstStep && skipsCoverStep)) && (
          <AppButton type="submit" loading={isPending}>
            Update Cover
          </AppButton>
        )
      }
    >
      <AppStepper
        steps={LEADER_COVER_STEPS}
        currentStep={currentStep}
        isPreviousDisabled={isFirstStep || isPending || skipsCoverStep}
        isNextDisabled={isLastStep || skipsCoverStep}
        onPrevious={handlePrevious}
        onNext={handleNext}
      >
        {/* Info cards shown on steps 1 and 2 */}
        {(isFirstStep || isCoverStep) && (
          <CardGrid columns={3} className="mb-2">
            <SectionCard title="Gang details" icon={Info}>
              <KeyValueList
                items={[
                  { label: "Gang code", value: gang.gangCode },
                  {
                    label: "Type",
                    value:
                      GANG_TYPE_OPTIONS.find(({ value }) => value === gang.type)
                        ?.label ?? gang.type,
                  },
                  {
                    label: "Leader",
                    value: gang.gangLeader.userDetails?.fullName ?? "–",
                  },
                  {
                    label: "Cover status",
                    value:
                      gang.gangLeader.coverStatus.charAt(0).toUpperCase() +
                      gang.gangLeader.coverStatus.slice(1),
                  },
                ]}
              />
            </SectionCard>

            <SectionCard title="Company" icon={House}>
              {gang.companyDetails ? (
                <KeyValueList
                  items={[
                    {
                      label: "Name",
                      value: gang.companyDetails.registeredBusinessName,
                    },
                    { label: "Email", value: gang.companyDetails.email },
                    {
                      label: "Phone",
                      value: gang.companyDetails.phone ?? "–",
                    },
                  ]}
                />
              ) : (
                <p className="text-muted-foreground">
                  The company no longer exists
                </p>
              )}
            </SectionCard>

            <SectionCard title="Gang leader" icon={UserRoundCheck}>
              <p className="mb-3 text-sm text-muted-foreground">
                You are choosing cover for this leader.
              </p>
              <GangRoster
                leader={gang.gangLeader}
                members={[]}
                showsCoverDetails
              />
            </SectionCard>
          </CardGrid>
        )}

        {/* Step 1: cover status, dates, reason */}
        {isFirstStep && (
          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelectField
              control={control}
              name="coverStatus"
              label="Cover status"
              options={LEADER_COVER_STATUS_OPTIONS}
              error={errors.coverStatus?.message}
              fieldClassName="sm:col-span-2"
            />

            {isAway && (
              <>
                <FormInputField
                  control={control}
                  name="coverStartDate"
                  label="Cover start date"
                  type="date"
                  error={errors.coverStartDate?.message}
                />

                <FormInputField
                  control={control}
                  name="coverEndDate"
                  label="Cover end date (optional)"
                  type="date"
                  min={getFirstEndDate(coverStartDate)}
                  hint="Leave empty for until further notice."
                  error={errors.coverEndDate?.message}
                />

                <FormTextareaField
                  control={control}
                  name="coverReason"
                  label="Cover reason"
                  placeholder="e.g. Annual leave"
                  fieldClassName="sm:col-span-2"
                  error={errors.coverReason?.message}
                />
              </>
            )}
          </div>
        )}

        {/* Step 2: pick the cover operative (only when covered) */}
        {isCoverStep && coverStatus === "covered" && (
          <div className="mt-2">
            <FormCardSelectField
              control={control}
              name="coverUserId"
              label="Cover operative"
              options={coverOptions}
              selectedOptions={selectedCoverOptions}
              onSelect={(option) => setChosenCoverOption(option)}
              page={usersPage}
              pageCount={usersPageCount}
              onPageChange={setUsersPage}
              isLoading={users.isLoading}
              isStale={users.isPlaceholderData}
              emptyText={
                users.isError
                  ? "The operatives could not be loaded"
                  : "No eligible operatives found"
              }
              error={errors.coverUserId?.message}
            />
          </div>
        )}

        {/* Step 3: preview */}
        {isLastStep && (
          <CardGrid columns={2}>
            <SectionCard title="Cover details" icon={CalendarDays}>
              <div className="flex flex-col gap-3">
                <Item variant="outline">
                  <ItemContent>
                    <ItemTitle>Cover status</ItemTitle>
                    <ItemDescription>
                      <StatusBadge
                        label={
                          coverStatus.charAt(0).toUpperCase() +
                          coverStatus.slice(1)
                        }
                        tone={
                          coverStatus === "covered"
                            ? "warning"
                            : coverStatus === "uncovered"
                              ? "danger"
                              : "success"
                        }
                      />
                    </ItemDescription>
                  </ItemContent>
                </Item>

                {isAway && (
                  <>
                    <Item variant="outline">
                      <ItemContent>
                        <ItemTitle>Start date</ItemTitle>
                        <ItemDescription>
                          {coverStartDate
                            ? formatUtcDate(`${coverStartDate}T00:00:00Z`)
                            : "–"}
                        </ItemDescription>
                      </ItemContent>
                    </Item>

                    <Item variant="outline">
                      <ItemContent>
                        <ItemTitle>End date</ItemTitle>
                        <ItemDescription>
                          {coverEndDate
                            ? formatUtcDate(`${coverEndDate}T00:00:00Z`)
                            : "Until further notice"}
                        </ItemDescription>
                      </ItemContent>
                    </Item>

                    <Item variant="outline">
                      <ItemContent>
                        <ItemTitle>Reason</ItemTitle>
                        <ItemDescription>{coverReason || "–"}</ItemDescription>
                      </ItemContent>
                    </Item>
                  </>
                )}
              </div>
            </SectionCard>

            <SectionCard
              title={
                coverStatus === "covered" ? "Cover operative" : "Gang leader"
              }
              icon={coverStatus === "covered" ? UserRoundCheck : UserRoundX}
            >
              {coverStatus === "covered" && selectedCoverOptions[0] ? (
                <Item variant="outline">
                  <ItemMedia>
                    <Avatar size="lg">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(selectedCoverOptions[0].label)}
                      </AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="font-semibold">
                      {selectedCoverOptions[0].label}
                    </ItemTitle>
                    <ItemDescription>
                      {selectedCoverOptions[0].description}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              ) : (
                <Item variant="outline">
                  <ItemMedia>
                    <Avatar size="lg">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(
                          gang.gangLeader.userDetails?.fullName ?? "?",
                        )}
                      </AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="font-semibold">
                      {gang.gangLeader.userDetails?.fullName ?? "–"}
                    </ItemTitle>
                    <ItemDescription>
                      {gang.gangLeader.userDetails?.employeeId
                        ? `Employee ID ${gang.gangLeader.userDetails.employeeId}`
                        : (gang.gangLeader.userDetails?.email ?? "–")}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              )}
            </SectionCard>
          </CardGrid>
        )}
      </AppStepper>
    </AppDialog>
  );
};

export default LeaderCoverDialog;
