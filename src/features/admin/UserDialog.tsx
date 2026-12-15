// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import KeyValueList from "@/components/common/KeyValueList";
import {
  USER_SCHEMA,
  USER_FORM_DEFAULT_VALUES,
  USER_ROLE_KINDS,
  ROLES_WITHOUT_COMPANY,
  OPERATIVE_ROLES,
  COMPANIES_PER_PAGE,
  SIGN_IN_NOTES,
  USER_ROLE_OPTIONS,
  USER_ACCOUNT_STATUS_OPTIONS,
} from "@/constants/user";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useCreateUser } from "@/hooks/useUserHook";
import type {
  CreateUserResponseData,
  CreateUserRequestBody,
} from "@/response-types/userResponseType";
import type { UserDialogProps, UserValues } from "@/types/admin";
import type { MetricItem } from "@/types/ui";
import { getUtcToday } from "@/utils/date";

// HELPER FUNCTIONS
// Field and wallboard users get sign-in details in the response. Office users get theirs by email.
const getCredentials = (
  data: CreateUserResponseData | undefined,
): MetricItem[] | null => {
  if (!data) return null;

  if ("pin" in data) {
    return [
      { label: "Employee ID", value: data.user.employeeId ?? "–" },
      { label: "PIN", value: data.pin },
    ];
  }

  if ("accessCode" in data) {
    return [{ label: "Access code", value: data.accessCode }];
  }

  return null;
};

// Form to add a user. The fields follow the chosen role.
// CMP
const UserDialog = ({ open, onClose }: UserDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    resetField,
    formState: { errors },
  } = useForm<UserValues, unknown, CreateUserRequestBody>({
    resolver: zodResolver(USER_SCHEMA),
    defaultValues: USER_FORM_DEFAULT_VALUES,
  });

  const role = useWatch({ control, name: "role" });
  const kind = USER_ROLE_KINDS[role];
  const needsCompany = !ROLES_WITHOUT_COMPANY.includes(role);
  // Only some roles can have an hourly rate
  const canHaveRate = OPERATIVE_ROLES.includes(role);
  const hourlyRate = useWatch({ control, name: "hourlyRate" });
  // The date and reason of a rate are asked for only once a rate is typed
  const hasRate = canHaveRate && hourlyRate.trim() !== "";

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);

  // NOTE: the first page decides when the form can be shown. A later search must not replace the form with the loader.
  const { isLoading: isFormLoading } = useGetCompanies(
    { page: 1, limit: COMPANIES_PER_PAGE },
    { enabled: open },
  );
  // The page and search shown in the company list. Without either, it is the same request as above.
  const companies = useGetCompanies(
    {
      page: companyPage,
      limit: COMPANIES_PER_PAGE,
      search: companySearch || undefined,
    },
    { enabled: open },
  );

  const companyOptions =
    companies.data?.data.companies.map(
      ({ _id: id, registeredBusinessName }) => ({
        value: id,
        label: registeredBusinessName,
      }),
    ) ?? [];

  const {
    mutate: createUser,
    data: createdUser,
    isPending: isCreating,
    reset: resetCreatedUser,
  } = useCreateUser();
  const credentials = getCredentials(createdUser?.data);
  // NOTE: Escape or a click outside must not hide a request in progress, or sign-in details that are shown only once
  const isLocked = isCreating || credentials !== null;
  // NOTE: one dialog shows the loader, the form and then the sign-in details, so it never closes and opens again between them
  const showsForm = !credentials && !isFormLoading;

  // FUNCTIONS
  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    // A new search starts again from the first page
    setCompanyPage(1);
  };

  // NOTE: the company field leaves the form for these roles, so a choice made earlier must not stay behind unseen
  const handleRoleChange = (value: string) => {
    if (ROLES_WITHOUT_COMPANY.some((name) => name === value)) {
      resetField("companyId");
    }
  };

  const handleClose = () => {
    reset(USER_FORM_DEFAULT_VALUES);
    handleCompanySearch("");
    resetCreatedUser();
    onClose();
  };

  const handleValidSubmit = (body: CreateUserRequestBody) => {
    createUser(body, {
      onSuccess: ({ data }) => {
        // With sign-in details to hand over, the dialog stays open
        if (!getCredentials(data)) handleClose();
      },
    });
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      variant={credentials ? "success" : "default"}
      icon={credentials ? undefined : UserPlus}
      title={credentials ? "User created" : "Add user"}
      description={credentials ? "Shown only once." : "Create a new account."}
      isLoading={!credentials && isFormLoading}
      isLocked={isLocked}
      onSubmit={showsForm ? handleSubmit(handleValidSubmit) : undefined}
      footer={
        credentials ? (
          <AppButton onClick={handleClose}>Done</AppButton>
        ) : (
          <AppButton type="submit" loading={isCreating}>
            Add user
          </AppButton>
        )
      }
    >
      {credentials && (
        <>
          <p className="text-muted-foreground">
            Give these sign-in details to the user now. They cannot be shown
            again.
          </p>
          <KeyValueList items={credentials} />
        </>
      )}

      {showsForm && (
        <>
          <p className="text-muted-foreground">{SIGN_IN_NOTES[kind]}</p>

          <FormSelectField
            control={control}
            name="role"
            label="Role"
            options={USER_ROLE_OPTIONS}
            onChange={handleRoleChange}
            error={errors.role?.message}
          />

          {kind !== "tv" && (
            <FormInputField
              control={control}
              name="fullName"
              label="Full name"
              placeholder="e.g. R. Singh"
              error={errors.fullName?.message}
            />
          )}

          {kind === "office" && (
            <FormInputField
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="name@houstongroup.example"
              error={errors.email?.message}
            />
          )}

          {needsCompany && (
            <FormSearchSelect
              control={control}
              name="companyId"
              label="Company"
              placeholder="Choose the company"
              searchPlaceholder="Search companies"
              options={companyOptions}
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
          )}

          {canHaveRate && (
            <FormInputField
              control={control}
              name="hourlyRate"
              label="Hourly rate in £ (optional)"
              inputMode="decimal"
              placeholder="e.g. 19.99"
              error={errors.hourlyRate?.message}
            />
          )}

          {hasRate && (
            <>
              <FormInputField
                control={control}
                name="hourlyRateEffectiveDate"
                label="Rate effective date (optional)"
                type="date"
                min={getUtcToday()}
                hint="Leave empty for today."
                error={errors.hourlyRateEffectiveDate?.message}
              />

              <FormTextareaField
                control={control}
                name="hourlyRateReason"
                label="Rate reason (optional)"
                placeholder="e.g. Starting rate"
                error={errors.hourlyRateReason?.message}
              />
            </>
          )}

          <FormSelectField
            control={control}
            name="accountStatus"
            label="Account status"
            options={USER_ACCOUNT_STATUS_OPTIONS}
            error={errors.accountStatus?.message}
          />
        </>
      )}
    </AppDialog>
  );
};

export default UserDialog;
