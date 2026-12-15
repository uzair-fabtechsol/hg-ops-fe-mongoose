// IMPORTS
import { Building2, CloudOff, PencilLine, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import KeyValueList from "@/components/common/KeyValueList";
import AppPagination from "@/components/common/AppPagination";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { COMPANY_TYPE_OPTIONS } from "@/constants/company";
import { COMPANIES_PER_PAGE } from "@/constants/user";
import { useDeleteCompany, useGetCompanies } from "@/hooks/useCompanyHook";
import type { Company } from "@/response-types/companyResponseType";

import CompanyFormDialog from "./CompanyFormDialog";

// CMP
const CompaniesTab = () => {
  // VARS
  const [page, setPage] = useState(1);
  const [isCompanyDialogOpen, setIsCompanyDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const { mutate: deleteCompany, isPending: isDeleting } = useDeleteCompany();
  const {
    data: companiesResponse,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetCompanies({ page, limit: COMPANIES_PER_PAGE });
  const companies = companiesResponse?.data.companies ?? [];
  const pageCount = companiesResponse?.data.pagination.totalPages ?? 1;

  // NOTE: deleting the last company of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(companiesResponse ? pageCount : page, 1);
  if (!isPlaceholderData && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  const handleCloseDelete = () => setCompanyToDelete(null);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    if (!companyToDelete) return;
    deleteCompany(companyToDelete._id, { onSuccess: handleCloseDelete });
  };

  const handleOpenCreateDialog = () => {
    setSelectedCompany(null);
    setIsCompanyDialogOpen(true);
  };

  const handleOpenEditDialog = (company: Company) => {
    setSelectedCompany(company);
    setIsCompanyDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setSelectedCompany(null);
    setIsCompanyDialogOpen(false);
  };

  const handleCompanySaved = () => {
    if (!selectedCompany) setPage(1);
    handleCloseDialog();
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Companies"
        pageDescription="Only one roofing company and one scaffolding company can exist. Only directors see across companies."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={handleOpenCreateDialog}
            disabled={
              isPending ||
              isError ||
              companies.length >= COMPANY_TYPE_OPTIONS.length
            }
          >
            Add company
          </AppButton>
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        {isPending ? (
          <div className="lg:col-span-2">
            <AppLoader />
          </div>
        ) : isError ? (
          <div className="lg:col-span-2">
            <EmptyState
              icon={CloudOff}
              title="The companies could not be loaded"
              description="Check your connection and try again."
              action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
            />
          </div>
        ) : companies.length === 0 ? (
          <div className="lg:col-span-2">
            <EmptyState
              icon={Building2}
              title="No companies found"
              description="Companies will appear here once they have been created."
            />
          </div>
        ) : (
          companies.map((company) => (
            <SectionCard
              key={company._id}
              title={company.registeredBusinessName}
              icon={Building2}
              action={
                <StatusBadge
                  label={company.status === "active" ? "Active" : "Inactive"}
                  tone={company.status === "active" ? "success" : "danger"}
                />
              }
              footer={
                <>
                  <AppButton
                    variant="destructive"
                    leftIcon={<AppIcon icon={Trash2} inheritColor />}
                    onClick={() => setCompanyToDelete(company)}
                  >
                    Delete
                  </AppButton>
                  <AppButton
                    variant="outline"
                    leftIcon={<AppIcon icon={PencilLine} inheritColor />}
                    onClick={() => handleOpenEditDialog(company)}
                  >
                    Edit
                  </AppButton>
                </>
              }
            >
              <KeyValueList
                items={[
                  {
                    label: "Company type",
                    value:
                      company.type === "roofing" ? "Roofing" : "Scaffolding",
                  },
                  {
                    label: "Company number",
                    value: company.companyNumber ?? "–",
                  },
                  { label: "VAT number", value: company.vatNumber ?? "–" },
                  { label: "Email", value: company.email },
                  { label: "Phone", value: company.phone ?? "–" },
                  { label: "Address", value: company.fullAddress },
                ]}
              />
            </SectionCard>
          ))
        )}
      </div>

      <AppPagination
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
        isDisabled={isPending || isError || isPlaceholderData}
      />

      {/* NOTE: it stays on screen while the request runs */}
      {companyToDelete && (
        <ConfirmDialog
          open
          onClose={handleCloseDelete}
          variant="danger"
          icon={Trash2}
          title="Delete this company?"
          description="This cannot be undone."
          message={`${companyToDelete.registeredBusinessName} will be permanently deleted. A company that other records use cannot be deleted, so make it inactive instead.`}
          confirmLabel="Delete company"
          onConfirm={handleDelete}
          isPending={isDeleting}
        />
      )}

      {isCompanyDialogOpen && (
        <CompanyFormDialog
          open={isCompanyDialogOpen}
          company={selectedCompany}
          companies={companies}
          onClose={handleCloseDialog}
          onSaved={handleCompanySaved}
        />
      )}
    </PageFlexCol>
  );
};

export default CompaniesTab;
