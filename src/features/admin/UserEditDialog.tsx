// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSearchSelect from "@/components/common/FormSearchSelect";
import {
  COMPANIES_PER_PAGE,
  getUserEditSchema,
  ROLES_WITHOUT_COMPANY,
  USER_ROLE_KINDS,
} from "@/constants/user";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useUpdateUser } from "@/hooks/useUserHook";
import type {
  UpdateUserRequestBody,
  User,
} from "@/response-types/userResponseType";
import type { UserEditDialogProps, UserEditValues } from "@/types/admin";

// HELPER FUNCTIONS
// The API takes only what changed
const getUpdateBody = (
  body: UpdateUserRequestBody,
  user: User,
): UpdateUserRequestBody => {
  const update: UpdateUserRequestBody = {};

  if (body.fullName !== user.fullName) update.fullName = body.fullName;
  if (body.email !== undefined && body.email !== user.email) {
    update.email = body.email;
  }
  if (
    body.companyId !== undefined &&
    body.companyId !== user.companyDetails?._id
  ) {
    update.companyId = body.companyId;
  }

  return update;
};

// Form to edit a user's name, email and company. The fields follow the user's role.
// NOTE: mount it only while it is open, so it always starts from the user's current details
// CMP
const UserEditDialog = ({ user, open, onClose }: UserEditDialogProps) => {
  // VARS
  const { role, companyDetails } = user;
  const isOffice = USER_ROLE_KINDS[role] === "office";
  const needsCompany = !ROLES_WITHOUT_COMPANY.includes(role);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UserEditValues, unknown, UpdateUserRequestBody>({
    resolver: zodResolver(getUserEditSchema(role)),
    defaultValues: {
      fullName: user.fullName,
      email: user.email ?? "",
      companyId: companyDetails?._id ?? "",
    },
  });

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies(
    {
      page: companyPage,
      limit: COMPANIES_PER_PAGE,
      search: companySearch || undefined,
    },
    { enabled: needsCompany },
  );
  const companyOptions =
    companies.data?.data.companies.map(
      ({ _id: id, registeredBusinessName }) => ({
        value: id,
        label: registeredBusinessName,
      }),
    ) ?? [];
  const initialCompanies = companyDetails
    ? [
        {
          value: companyDetails._id,
          label: companyDetails.registeredBusinessName,
        },
      ]
    : [];

  const { mutate: updateUser, isPending: isSaving } = useUpdateUser();

  // FUNCTIONS
  // A new search starts again from the first page
  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    setCompanyPage(1);
  };

  const handleValidSubmit = (body: UpdateUserRequestBody) => {
    const update = getUpdateBody(body, user);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updateUser({ userId: user._id, body: update }, { onSuccess: onClose });
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={PencilLine}
      title="Edit user"
      description="Update this user's details."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          Save changes
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="fullName"
        label="Full name"
        error={errors.fullName?.message}
      />

      {isOffice && (
        <FormInputField
          control={control}
          name="email"
          label="Email"
          type="email"
          hint="The user signs in with this email."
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
          initialOptions={initialCompanies}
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
    </AppDialog>
  );
};

export default UserEditDialog;
