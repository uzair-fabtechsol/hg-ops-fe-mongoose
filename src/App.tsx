import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import GuestRoute from "@/components/layout/GuestRoute";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import QueryProvider from "@/providers/QueryProvider";
import ToastProvider from "@/providers/ToastProvider";

import NotFoundPage from "@/pages/NotFoundPage";
import SignInPage from "@/pages/SignInPage";

import DirectorLayout from "@/layouts/DirectorLayout";
import DirectorLiveOperationsPage from "@/pages/DirectorLiveOperationsPage";
import DirectorScaffoldBillingPage from "@/pages/DirectorScaffoldBillingPage";
import DirectorFinancialPage from "@/pages/DirectorFinancialPage";
import DirectorJobHistoryPage from "@/pages/DirectorJobHistoryPage";
import DirectorProfilePage from "@/pages/DirectorProfilePage";
import DirectorNotificationsPage from "@/pages/DirectorNotificationsPage";
import DirectorSearchPage from "@/pages/DirectorSearchPage";
import DirectorHelpPage from "@/pages/DirectorHelpPage";

import PlannerLayout from "@/layouts/PlannerLayout";
import PlannerPlanningBoardPage from "@/pages/PlannerPlanningBoardPage";
import PlannerJobsPage from "@/pages/PlannerJobsPage";
import PlannerVariationsPage from "@/pages/PlannerVariationsPage";
import PlannerVariationDetailsPage from "@/pages/PlannerVariationDetailsPage";
import PlannerScaffoldRequestsPage from "@/pages/PlannerScaffoldRequestsPage";
import PlannerScaffoldRequestDetailsPage from "@/pages/PlannerScaffoldRequestDetailsPage";
import PlannerCompletionReviewPage from "@/pages/PlannerCompletionReviewPage";
import PlannerTimesheetsPage from "@/pages/PlannerTimesheetsPage";
import PlannerInvoicesAndStockPage from "@/pages/PlannerInvoicesAndStockPage";
import PlannerGangDetailPage from "@/pages/PlannerGangDetailPage";
import PlannerJobDetailPage from "@/pages/PlannerJobDetailPage";
import PlannerVisitDetailPage from "@/pages/PlannerVisitDetailPage";
import PlannerVisitTimeSheetPage from "@/pages/PlannerVisitTimeSheetPage";
import PlannerJobHistoryPage from "@/pages/PlannerJobHistoryPage";
import PlannerProfilePage from "@/pages/PlannerProfilePage";
import PlannerNotificationsPage from "@/pages/PlannerNotificationsPage";
import PlannerSearchPage from "@/pages/PlannerSearchPage";
import PlannerHelpPage from "@/pages/PlannerHelpPage";

import ControllerLayout from "@/layouts/ControllerLayout";
import ControllerDashboardPage from "@/pages/ControllerDashboardPage";
import ControllerErectionsPage from "@/pages/ControllerErectionsPage";
import ControllerInspectionsAndSafetyPage from "@/pages/ControllerInspectionsAndSafetyPage";
import ControllerStrikeReviewPage from "@/pages/ControllerStrikeReviewPage";
import ControllerWeeklyBillingPage from "@/pages/ControllerWeeklyBillingPage";
import ControllerScaffoldRecordPage from "@/pages/ControllerScaffoldRecordPage";
import ControllerInspectionRecordPage from "@/pages/ControllerInspectionRecordPage";
import ControllerStrikeAuthorisationPage from "@/pages/ControllerStrikeAuthorisationPage";
import ControllerJobHistoryPage from "@/pages/ControllerJobHistoryPage";
import ControllerProfilePage from "@/pages/ControllerProfilePage";
import ControllerNotificationsPage from "@/pages/ControllerNotificationsPage";
import ControllerSearchPage from "@/pages/ControllerSearchPage";
import ControllerHelpPage from "@/pages/ControllerHelpPage";

import AccountsLayout from "@/layouts/AccountsLayout";
import AccountsCompletedJobsPage from "@/pages/AccountsCompletedJobsPage";
import AccountsInvoicingAndExportsPage from "@/pages/AccountsInvoicingAndExportsPage";
import AccountsPayAndTaxPage from "@/pages/AccountsPayAndTaxPage";
import AccountsJobHistoryPage from "@/pages/AccountsJobHistoryPage";
import AccountsProfilePage from "@/pages/AccountsProfilePage";
import AccountsNotificationsPage from "@/pages/AccountsNotificationsPage";
import AccountsSearchPage from "@/pages/AccountsSearchPage";
import AccountsHelpPage from "@/pages/AccountsHelpPage";

import AdminLayout from "@/layouts/AdminLayout";
import AdminPeoplePage from "@/pages/AdminPeoplePage";
import AdminContractDetailPage from "@/pages/AdminContractDetailPage";
import AdminGangDetailPage from "@/pages/AdminGangDetailPage";
import AdminClientsAndPricesPage from "@/pages/AdminClientsAndPricesPage";
import AdminSafetyAndSettingsPage from "@/pages/AdminSafetyAndSettingsPage";
import AdminDataAndAuditPage from "@/pages/AdminDataAndAuditPage";
import AdminMaterialsPage from "@/pages/AdminMaterialsPage";
import AdminAuditHistoryPage from "@/pages/AdminAuditHistoryPage";
import AdminProfilePage from "@/pages/AdminProfilePage";
import AdminNotificationsPage from "@/pages/AdminNotificationsPage";
import AdminSearchPage from "@/pages/AdminSearchPage";
import AdminHelpPage from "@/pages/AdminHelpPage";

import OperativeLayout from "@/layouts/OperativeLayout";
import OperativeJobsPage from "@/pages/OperativeJobsPage";
import OperativeJobDetailPage from "@/pages/OperativeJobDetailPage";
import OperativeJobVisitDetailPage from "@/pages/OperativeJobVisitDetailPage";
import OperativeGangPage from "@/pages/OperativeGangPage";
import OperativeVanStockPage from "@/pages/OperativeVanStockPage";
import OperativeDevicePage from "@/pages/OperativeDevicePage";
import OperativeProfilePage from "@/pages/OperativeProfilePage";
import OperativeHelpPage from "@/pages/OperativeHelpPage";

import SurveysLayout from "@/layouts/SurveysLayout";
import SurveysJobsToSurveyPage from "@/pages/SurveysJobsToSurveyPage";
import SurveysSurveyPage from "@/pages/SurveysSurveyPage";
import SurveysHelpPage from "@/pages/SurveysHelpPage";
import SurveysProfilePage from "@/pages/SurveysProfilePage";

import ScafOpLayout from "@/layouts/ScafOpLayout";
import ScafOpMyClockPage from "@/pages/ScafOpMyClockPage";
import ScafOpJobsPage from "@/pages/ScafOpJobsPage";
import ScafOpClockPage from "@/pages/ScafOpClockPage";
import ScafOpInspectPage from "@/pages/ScafOpInspectPage";
import ScafOpHelpPage from "@/pages/ScafOpHelpPage";
import ScafOpJobPage from "@/pages/ScafOpJobPage";
import ScafOpDoNotUsePage from "@/pages/ScafOpDoNotUsePage";
import ScafOpDismantlePage from "@/pages/ScafOpDismantlePage";
import ScafOpProfilePage from "@/pages/ScafOpProfilePage";

import WallboardPage from "@/pages/WallboardPage";

// CMP CMP CMP
const App = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <QueryProvider>
      <BrowserRouter>
        <ToastProvider />
        <Routes>
          {/* DIVIDER Auth part -------------------------------------- */}
          <Route path="/" element={<Navigate to="/auth/signin" replace />} />
          <Route element={<GuestRoute />}>
            <Route path="/auth/signin" element={<SignInPage />} />
          </Route>

          {/* DIVIDER Director part -------------------------------------- */}
          <Route element={<ProtectedRoute allowedRoles={["director"]} />}>
            <Route element={<DirectorLayout />}>
              <Route
                path="/director/live-operations"
                element={<DirectorLiveOperationsPage />}
              />
              <Route
                path="/director/scaffold-billing"
                element={<DirectorScaffoldBillingPage />}
              />
              <Route
                path="/director/financial"
                element={<DirectorFinancialPage />}
              />
              <Route
                path="/director/job-history/:id"
                element={<DirectorJobHistoryPage />}
              />
              <Route
                path="/director/profile"
                element={<DirectorProfilePage />}
              />
              <Route
                path="/director/notifications"
                element={<DirectorNotificationsPage />}
              />
              <Route path="/director/search" element={<DirectorSearchPage />} />
              <Route path="/director/help" element={<DirectorHelpPage />} />
            </Route>
          </Route>

          {/* DIVIDER Planner part -------------------------------------- */}
          <Route element={<ProtectedRoute allowedRoles={["roofingPlanner"]} />}>
            <Route element={<PlannerLayout />}>
              <Route
                path="/planner/planning-board"
                element={<PlannerPlanningBoardPage />}
              />
              <Route path="/planner/jobs" element={<PlannerJobsPage />} />
              <Route
                path="/planner/jobs/:id"
                element={<PlannerJobDetailPage />}
              />
              <Route
                path="/planner/jobs/:id/visits/:visitId"
                element={<PlannerVisitDetailPage />}
              />
              <Route
                path="/planner/gangs/:id"
                element={<PlannerGangDetailPage />}
              />
              <Route
                path="/planner/variations"
                element={<PlannerVariationsPage />}
              />
              <Route
                path="/planner/variations/:visitId"
                element={<PlannerVariationDetailsPage />}
              />
              <Route
                path="/planner/scaffold-requests"
                element={<PlannerScaffoldRequestsPage />}
              />
              <Route
                path="/planner/scaffold-requests/:visitId"
                element={<PlannerScaffoldRequestDetailsPage />}
              />
              <Route
                path="/planner/completion-review"
                element={<PlannerCompletionReviewPage />}
              />
              <Route
                path="/planner/timesheets"
                element={<PlannerTimesheetsPage />}
              />
              <Route
                path="/planner/timesheets/:visitId"
                element={<PlannerVisitTimeSheetPage />}
              />
              <Route
                path="/planner/invoices-and-stock"
                element={<PlannerInvoicesAndStockPage />}
              />
              <Route
                path="/planner/job-history/:id"
                element={<PlannerJobHistoryPage />}
              />
              <Route path="/planner/profile" element={<PlannerProfilePage />} />
              <Route
                path="/planner/notifications"
                element={<PlannerNotificationsPage />}
              />
              <Route path="/planner/search" element={<PlannerSearchPage />} />
              <Route path="/planner/help" element={<PlannerHelpPage />} />
            </Route>
          </Route>

          {/* DIVIDER Controller part -------------------------------------- */}
          <Route
            element={<ProtectedRoute allowedRoles={["scaffOpsController"]} />}
          >
            <Route element={<ControllerLayout />}>
              <Route
                path="/controller/dashboard"
                element={<ControllerDashboardPage />}
              />
              <Route
                path="/controller/erections"
                element={<ControllerErectionsPage />}
              />
              <Route
                path="/controller/inspections-and-safety"
                element={<ControllerInspectionsAndSafetyPage />}
              />
              <Route
                path="/controller/strike-review"
                element={<ControllerStrikeReviewPage />}
              />
              <Route
                path="/controller/weekly-billing"
                element={<ControllerWeeklyBillingPage />}
              />
              <Route
                path="/controller/scaffolds/:id"
                element={<ControllerScaffoldRecordPage />}
              />
              <Route
                path="/controller/scaffolds/:id/inspection"
                element={<ControllerInspectionRecordPage />}
              />
              <Route
                path="/controller/scaffolds/:id/strike"
                element={<ControllerStrikeAuthorisationPage />}
              />
              <Route
                path="/controller/job-history/:id"
                element={<ControllerJobHistoryPage />}
              />
              <Route
                path="/controller/profile"
                element={<ControllerProfilePage />}
              />
              <Route
                path="/controller/notifications"
                element={<ControllerNotificationsPage />}
              />
              <Route
                path="/controller/search"
                element={<ControllerSearchPage />}
              />
              <Route path="/controller/help" element={<ControllerHelpPage />} />
            </Route>
          </Route>

          {/* DIVIDER Accounts part -------------------------------------- */}
          <Route element={<ProtectedRoute allowedRoles={["accounts"]} />}>
            <Route element={<AccountsLayout />}>
              <Route
                path="/accounts/completed-jobs"
                element={<AccountsCompletedJobsPage />}
              />
              <Route
                path="/accounts/invoicing-and-exports"
                element={<AccountsInvoicingAndExportsPage />}
              />
              <Route
                path="/accounts/pay-and-tax"
                element={<AccountsPayAndTaxPage />}
              />
              <Route
                path="/accounts/job-history/:id"
                element={<AccountsJobHistoryPage />}
              />
              <Route
                path="/accounts/profile"
                element={<AccountsProfilePage />}
              />
              <Route
                path="/accounts/notifications"
                element={<AccountsNotificationsPage />}
              />
              <Route path="/accounts/search" element={<AccountsSearchPage />} />
              <Route path="/accounts/help" element={<AccountsHelpPage />} />
            </Route>
          </Route>

          {/* DIVIDER Admin part -------------------------------------- */}
          <Route element={<ProtectedRoute allowedRoles={["administrator"]} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/people" element={<AdminPeoplePage />} />
              <Route
                path="/admin/gangs/:id"
                element={<AdminGangDetailPage />}
              />
              <Route
                path="/admin/contracts/:id"
                element={<AdminContractDetailPage />}
              />
              <Route
                path="/admin/clients-and-prices"
                element={<AdminClientsAndPricesPage />}
              />
              <Route
                path="/admin/safety-and-settings"
                element={<AdminSafetyAndSettingsPage />}
              />
              <Route path="/admin/materials" element={<AdminMaterialsPage />} />
              <Route
                path="/admin/data-and-audit"
                element={<AdminDataAndAuditPage />}
              />
              <Route
                path="/admin/audit-history"
                element={<AdminAuditHistoryPage />}
              />
              <Route path="/admin/profile" element={<AdminProfilePage />} />
              <Route
                path="/admin/notifications"
                element={<AdminNotificationsPage />}
              />
              <Route path="/admin/search" element={<AdminSearchPage />} />
              <Route path="/admin/help" element={<AdminHelpPage />} />
            </Route>
          </Route>

          {/* DIVIDER Surveys part -------------------------------------- */}
          <Route
            element={<ProtectedRoute allowedRoles={["opsLeaderPreSurveys"]} />}
          >
            <Route element={<SurveysLayout />}>
              <Route
                path="/surveys/jobs-to-survey"
                element={<SurveysJobsToSurveyPage />}
              />
              <Route path="/surveys/survey" element={<SurveysSurveyPage />} />
              <Route path="/surveys/help" element={<SurveysHelpPage />} />
              <Route path="/surveys/profile" element={<SurveysProfilePage />} />
            </Route>
          </Route>

          {/* DIVIDER Operative part -------------------------------------- */}
          <Route
            element={<ProtectedRoute allowedRoles={["roofingOperative"]} />}
          >
            <Route element={<OperativeLayout />}>
              <Route path="/operative/jobs" element={<OperativeJobsPage />} />
              <Route
                path="/operative/jobs/:id"
                element={<OperativeJobDetailPage />}
              />
              <Route
                path="/operative/jobs/:id/visits/:visitId"
                element={<OperativeJobVisitDetailPage />}
              />
              <Route path="/operative/gang" element={<OperativeGangPage />} />
              <Route
                path="/operative/van-stock"
                element={<OperativeVanStockPage />}
              />
              <Route
                path="/operative/device"
                element={<OperativeDevicePage />}
              />
              <Route
                path="/operative/profile"
                element={<OperativeProfilePage />}
              />
              <Route path="/operative/help" element={<OperativeHelpPage />} />
            </Route>
          </Route>

          {/* DIVIDER ScafOp part -------------------------------------- */}
          <Route
            element={<ProtectedRoute allowedRoles={["scaffoldingOperative"]} />}
          >
            <Route element={<ScafOpLayout />}>
              <Route path="/scaf-op/my-clock" element={<ScafOpMyClockPage />} />
              <Route path="/scaf-op/jobs" element={<ScafOpJobsPage />} />
              <Route path="/scaf-op/jobs/:id" element={<ScafOpJobPage />} />
              <Route
                path="/scaf-op/do-not-use"
                element={<ScafOpDoNotUsePage />}
              />
              <Route
                path="/scaf-op/dismantle"
                element={<ScafOpDismantlePage />}
              />
              <Route path="/scaf-op/clock" element={<ScafOpClockPage />} />
              <Route path="/scaf-op/inspect" element={<ScafOpInspectPage />} />
              <Route path="/scaf-op/help" element={<ScafOpHelpPage />} />
              <Route path="/scaf-op/profile" element={<ScafOpProfilePage />} />
            </Route>
          </Route>

          {/* DIVIDER Wallboard part -------------------------------------- */}
          <Route element={<ProtectedRoute allowedRoles={["wallboard"]} />}>
            <Route path="/wallboard" element={<WallboardPage />} />
          </Route>

          {/* DIVIDER Not found part -------------------------------------- */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </QueryProvider>
  );
};

export default App;
