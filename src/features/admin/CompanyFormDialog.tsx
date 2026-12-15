// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2 } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  COMPANY_FORM_DEFAULT_VALUES,
  COMPANY_SCHEMA,
  COMPANY_STATUS_OPTIONS,
  COMPANY_TYPE_OPTIONS,
} from "@/constants/company";
import { useCreateCompany, useUpdateCompany } from "@/hooks/useCompanyHook";
import type { CreateCompanyRequestBody } from "@/response-types/companyResponseType";
import type { CompanyFormDialogProps, CompanyValues } from "@/types/admin";

// Form to create or edit a company
// CMP
const CompanyFormDialog = ({
  open,
  onClose,
  onSaved,
  company,
  companies,
}: CompanyFormDialogProps) => {
  // VARS
  const isEditing = company !== null;
  const availableTypeOptions = COMPANY_TYPE_OPTIONS.filter(
    ({ value }) =>
      !companies.some(
        (existingCompany) =>
          existingCompany.type === value &&
          existingCompany._id !== company?._id,
      ),
  );
  const defaultValues: CompanyValues = company
    ? {
        type: company.type,
        registeredBusinessName: company.registeredBusinessName,
        companyNumber: company.companyNumber ?? "",
        vatNumber: company.vatNumber ?? "",
        email: company.email,
        phone: company.phone ?? "",
        fullAddress: company.fullAddress,
        status: company.status,
      }
    : {
        ...COMPANY_FORM_DEFAULT_VALUES,
        type:
          availableTypeOptions[0]?.value ?? COMPANY_FORM_DEFAULT_VALUES.type,
      };
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CompanyValues, unknown, CreateCompanyRequestBody>({
    resolver: zodResolver(COMPANY_SCHEMA),
    defaultValues,
  });
  const { mutate: createCompany, isPending: isCreating } = useCreateCompany();
  const { mutate: updateCompany, isPending: isUpdating } = useUpdateCompany();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleClose = () => {
    reset(COMPANY_FORM_DEFAULT_VALUES);
    onClose();
  };

  const handleSaved = () => {
    reset(COMPANY_FORM_DEFAULT_VALUES);
    onSaved();
  };

  const handleValidSubmit = (body: CreateCompanyRequestBody) => {
    if (company) {
      // NOTE: the API cannot clear an optional field. An empty one is left out of the request, so the old value would stay without a word.
      const isNumberCleared = company.companyNumber && !body.companyNumber;
      const isVatNumberCleared = company.vatNumber && !body.vatNumber;
      const isPhoneCleared = company.phone && !body.phone;

      if (isNumberCleared) {
        setError("companyNumber", {
          message: "The company number can be changed but not removed",
        });
      }
      if (isPhoneCleared) {
        setError("phone", {
          message: "The phone number can be changed but not removed",
        });
      }
      if (isVatNumberCleared) {
        setError("vatNumber", {
          message: "The VAT number can be changed but not removed",
        });
      }
      if (isNumberCleared || isVatNumberCleared || isPhoneCleared) return;

      updateCompany(
        { companyId: company._id, body },
        { onSuccess: handleSaved },
      );
      return;
    }

    createCompany(body, { onSuccess: handleSaved });
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={Building2}
      title={isEditing ? "Edit company" : "Add company"}
      description={
        isEditing
          ? "Update company details."
          : "Create a company in the system."
      }
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add company"}
        </AppButton>
      }
    >
      <FormSelectField
        control={control}
        name="type"
        label="Company type"
        options={availableTypeOptions}
      />

      <FormInputField
        control={control}
        name="registeredBusinessName"
        label="Registered business name"
        placeholder="e.g. Houston Group Roofing Ltd"
        error={errors.registeredBusinessName?.message}
      />

      <FormInputField
        control={control}
        name="companyNumber"
        label="Company number (optional)"
        error={errors.companyNumber?.message}
      />

      <FormInputField
        control={control}
        name="vatNumber"
        label="VAT number (optional)"
        error={errors.vatNumber?.message}
      />

      <FormInputField
        control={control}
        name="email"
        label="Email"
        type="email"
        error={errors.email?.message}
      />

      <FormInputField
        control={control}
        name="phone"
        label="Phone (optional)"
        type="tel"
        error={errors.phone?.message}
      />

      <FormTextareaField
        control={control}
        name="fullAddress"
        label="Full address"
        rows={3}
        error={errors.fullAddress?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={COMPANY_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default CompanyFormDialog;
