// IMPORTS
import { Document, Image, Page, Text, View } from "@react-pdf/renderer";

import { EMPTY_VALUE } from "@/constants/ui";
import {
  REPORT_BRAND_NAME,
  REPORT_CARD_MAX_EVENTS,
  REPORT_KEEP_TOGETHER_ROWS,
  REPORT_LOGO_URL,
  REPORT_NOTE_MAX_LENGTH,
  REPORT_PHOTOS_PER_ROW,
  REPORT_STYLES,
} from "@/constants/visitReport";
import { VISIT_TIMER_EVENT_LABELS } from "@/constants/operativeJob";
import type { JobVisitGangAssignment } from "@/response-types/jobVisitResponseType";
import type { VisitReportDocumentProps } from "@/types/visitReport";
import { formatVisitClock } from "@/utils/date";
import {
  camelToTitleCase,
  formatDate,
  formatDateTime,
  formatQuantity,
  formatUtcDate,
} from "@/utils/format";
import { getOutcomeLabel } from "@/utils/jobVisitDetails";
import { getUnitLabel } from "@/utils/material";
import { getSorUnitLabel } from "@/utils/sorLine";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

import ReportFields from "./ReportFields";
import ReportPhotos from "./ReportPhotos";
import ReportSection from "./ReportSection";
import ReportTable from "./ReportTable";

// HELPER FUNCTIONS
const orEmpty = (value: string | null | undefined) => value || EMPTY_VALUE;

const dateOrEmpty = (value: string | null | undefined) =>
  value ? formatDate(value) : EMPTY_VALUE;

const dateTimeOrEmpty = (value: string | null | undefined) =>
  value ? formatDateTime(value) : EMPTY_VALUE;

const getGangRow = (role: string, assignment: JobVisitGangAssignment) => {
  const { userDetails, coverUserDetails, coverStatus } = assignment;
  const period = assignment.coverStartDate
    ? `${formatDate(assignment.coverStartDate)} to ${
        assignment.coverEndDate
          ? formatDate(assignment.coverEndDate)
          : "further notice"
      }`
    : "";

  return [
    role,
    orEmpty(userDetails?.fullName),
    orEmpty(userDetails?.employeeId),
    camelToTitleCase(coverStatus),
    orEmpty(coverUserDetails?.fullName),
    orEmpty([assignment.coverReason, period].filter(Boolean).join(", ")),
  ];
};

const getPhotoRows = (photos: string[]) =>
  Array.from(
    { length: Math.ceil(photos.length / REPORT_PHOTOS_PER_ROW) },
    (_, row) =>
      photos.slice(
        row * REPORT_PHOTOS_PER_ROW,
        (row + 1) * REPORT_PHOTOS_PER_ROW,
      ),
  );

// The branded PDF of a completed visit: everything recorded on it. It holds no prices, as the gang leader never receives them
// CMP
const VisitReportDocument = ({
  visit,
  job,
  sorLines,
  images,
}: VisitReportDocumentProps) => {
  // VARS
  const gang = visit.gangSnapshot;
  const company = job?.companyDetails;
  const client = job?.clientDetails;
  const contract = job?.contractDetails;
  // The timers are stopped when the visit is completed
  const endedAt = Date.parse(visit.outcome?.recordedAt ?? visit.updatedAt);
  const photoSections = [
    { title: "Before photos", photos: visit.beforePhotos },
    { title: "After photos", photos: visit.afterPhotos },
  ];

  // FUNCTIONS

  // JSX
  return (
    <Document
      title={`${visit.code} visit report`}
      author={REPORT_BRAND_NAME}
      subject={visit.title}
    >
      <Page size="A4" style={REPORT_STYLES.page}>
        <View style={REPORT_STYLES.banner}>
          <View style={REPORT_STYLES.logoBox}>
            <Image src={images[REPORT_LOGO_URL]} style={REPORT_STYLES.logo} />
          </View>
          <View>
            <Text style={REPORT_STYLES.brand}>{REPORT_BRAND_NAME}</Text>
            <Text style={REPORT_STYLES.bannerText}>Visit report</Text>
          </View>
          <View style={REPORT_STYLES.bannerEnd}>
            <Text style={REPORT_STYLES.brand}>{visit.code}</Text>
            <Text style={REPORT_STYLES.bannerText}>
              {formatUtcDate(visit.visitDate)}
            </Text>
          </View>
        </View>

        <Text style={REPORT_STYLES.title}>{visit.title}</Text>
        <Text style={REPORT_STYLES.pill}>{camelToTitleCase(visit.status)}</Text>

        <ReportSection title="Visit" keepTogether>
          <ReportFields
            fields={[
              { label: "Visit number", value: `#${visit.visitNumber}` },
              {
                label: "Visit type",
                value: camelToTitleCase(visit.jobVisitType),
              },
              {
                label: "Date range",
                value: visit.isOutOfRange ? "Out of range" : "In range",
              },
              {
                label: "Arrived at field",
                value: dateTimeOrEmpty(visit.arrivedAtFieldAt),
              },
              {
                label: "Completed",
                value: dateTimeOrEmpty(visit.outcome?.recordedAt),
              },
              {
                label: "RAMS completed",
                value: visit.ramsCompleted ? "Yes" : "No",
              },
              { label: "Created", value: formatDateTime(visit.createdAt) },
              { label: "Last updated", value: formatDateTime(visit.updatedAt) },
              { label: "Notes", value: orEmpty(visit.notes) },
            ]}
          />
        </ReportSection>

        <ReportSection title="Outcome" keepTogether>
          <Text>{getOutcomeLabel(visit.outcome)}</Text>
        </ReportSection>

        <ReportSection title="Visit summary" keepTogether>
          <Text>{orEmpty(visit.summary)}</Text>
        </ReportSection>

        <ReportSection title="Job" keepTogether>
          <ReportFields
            fields={[
              {
                label: "Job title",
                value: orEmpty(job?.title ?? visit.jobDetails?.title),
              },
              {
                label: "Job code",
                value: orEmpty(job?.code ?? visit.jobDetails?.code),
              },
              {
                label: "Status",
                value: job ? camelToTitleCase(job.status) : EMPTY_VALUE,
              },
              {
                label: "Job type",
                value: job ? camelToTitleCase(job.jobType) : EMPTY_VALUE,
              },
              {
                label: "Source",
                value: job ? camelToTitleCase(job.source) : EMPTY_VALUE,
              },
              {
                label: "Connect reference",
                value: orEmpty(job?.connectReference),
              },
              {
                label: "Address",
                value: orEmpty(job?.address ?? visit.jobDetails?.address),
              },
              {
                label: "Location",
                value: job
                  ? `${job.location.lat}, ${job.location.lng}`
                  : EMPTY_VALUE,
              },
              {
                label: "Priority",
                value: orEmpty(job?.priorityRuleDetails?.title),
              },
              {
                label: "Client due date",
                value: dateOrEmpty(job?.clientDueDate),
              },
              {
                label: "Planned due date",
                value: dateOrEmpty(job?.plannedDueDate),
              },
            ]}
          />
        </ReportSection>

        <ReportSection title="Client" keepTogether>
          <ReportFields
            fields={[
              { label: "Name", value: orEmpty(client?.fullName) },
              {
                label: "Business",
                value: orEmpty(client?.registeredBusinessName),
              },
              { label: "Email", value: orEmpty(client?.email) },
              { label: "Phone", value: orEmpty(client?.phone) },
              { label: "Address", value: orEmpty(client?.fullAddress) },
            ]}
          />
        </ReportSection>

        <ReportSection title="Company" keepTogether>
          <ReportFields
            fields={[
              {
                label: "Name",
                value: orEmpty(company?.registeredBusinessName),
              },
              {
                label: "Company number",
                value: orEmpty(company?.companyNumber),
              },
              { label: "VAT number", value: orEmpty(company?.vatNumber) },
              { label: "Email", value: orEmpty(company?.email) },
              { label: "Phone", value: orEmpty(company?.phone) },
              { label: "Address", value: orEmpty(company?.fullAddress) },
            ]}
          />
        </ReportSection>

        {contract && (
          <ReportSection title="Contract" keepTogether>
            <ReportFields
              fields={[
                { label: "Title", value: contract.title },
                { label: "Code", value: contract.code },
                { label: "Reference", value: contract.reference },
                { label: "Starts", value: formatDate(contract.startDate) },
                { label: "Ends", value: formatDate(contract.endDate) },
                { label: "Description", value: contract.description },
              ]}
            />
          </ReportSection>
        )}

        <ReportSection title="Gang" keepTogether>
          <ReportFields
            fields={[
              {
                label: "Gang code",
                value: orEmpty(gang?.gangCode ?? visit.gangDetails?.gangCode),
              },
              {
                label: "Members",
                value: gang ? String(gang.totalMembers) : EMPTY_VALUE,
              },
              {
                label: "Understaffed",
                value: gang?.isUnderstaffed ? "Yes" : "No",
              },
            ]}
          />
          {gang && (
            <View style={REPORT_STYLES.section}>
              <ReportTable
                columns={[
                  { label: "Role", width: 10 },
                  { label: "Name", width: 20 },
                  { label: "Employee ID", width: 13 },
                  { label: "Cover", width: 12 },
                  { label: "Covered by", width: 20 },
                  { label: "Cover reason and dates", width: 25 },
                ]}
                rows={[
                  getGangRow("Leader", gang.gangLeader),
                  ...gang.gangMembers.map((member) =>
                    getGangRow("Member", member),
                  ),
                ]}
                emptyText="No gang members recorded."
              />
            </View>
          )}
        </ReportSection>

        <ReportSection
          title="Time sheet"
          canSplitFirst={
            (visit.visitTimeSheet[0]?.events.length ?? 0) >
            REPORT_CARD_MAX_EVENTS
          }
        >
          {visit.visitTimeSheet.map((sheet, index) => (
            <View
              key={index}
              style={REPORT_STYLES.card}
              wrap={sheet.events.length > REPORT_CARD_MAX_EVENTS}
            >
              <Text style={REPORT_STYLES.strong}>
                {sheet.userDetails?.fullName ?? "Unknown user"} ·{" "}
                {formatVisitClock(getWorkedMilliseconds(sheet, endedAt))} on
                site · {camelToTitleCase(getTimerStatus(sheet))}
              </Text>
              <Text style={REPORT_STYLES.muted}>
                Started {dateTimeOrEmpty(sheet.startedAt)} · Ended{" "}
                {dateTimeOrEmpty(sheet.endedAt)}
              </Text>
              <ReportTable
                columns={[
                  { label: "Event", width: 14 },
                  { label: "Time", width: 36 },
                  { label: "Reason", width: 30 },
                  { label: "Recorded by", width: 20 },
                ]}
                rows={sheet.events.map((event) => [
                  VISIT_TIMER_EVENT_LABELS[event.type],
                  formatDateTime(event.occurredAt),
                  orEmpty(event.reason),
                  orEmpty(event.byUserDetails?.fullName),
                ])}
                emptyText="No events recorded."
              />
            </View>
          ))}
        </ReportSection>

        <ReportSection title="Risk assessments">
          {visit.riskAssessments.map((check) => (
            <View
              key={check.riskAssessmentId}
              style={REPORT_STYLES.card}
              wrap={false}
            >
              <Text style={REPORT_STYLES.strong}>
                {check.hazardTitle}
                {check.isCritical ? " · Critical" : ""}
                {check.isCustom ? " · Added on this visit" : ""}
              </Text>
              <Text>{check.questionText}</Text>
              {check.helpText && (
                <Text style={REPORT_STYLES.muted}>{check.helpText}</Text>
              )}
              <Text style={REPORT_STYLES.strong}>
                Answer:{" "}
                {check.answer ? camelToTitleCase(check.answer) : EMPTY_VALUE}
              </Text>
              <ReportPhotos photos={check.photos} images={images} />
            </View>
          ))}
        </ReportSection>

        <View
          style={REPORT_STYLES.section}
          wrap={!(visit.methodStatements.length <= REPORT_KEEP_TOGETHER_ROWS)}
        >
          <ReportTable
            sectionTitle="Method statements"
            columns={[
              { label: "Step", width: 8 },
              { label: "Title", width: 32 },
              { label: "Description", width: 60 },
            ]}
            rows={visit.methodStatements.map((step, index) => [
              String(index + 1),
              step.isCustom
                ? `${step.title} (added on this visit)`
                : step.title,
              orEmpty(step.description),
            ])}
            emptyText="No method statement steps."
          />
        </View>

        {photoSections.map(({ title, photos }) => (
          <ReportSection key={title} title={title}>
            {photos.length === 0 && (
              <Text style={REPORT_STYLES.muted}>No photos added.</Text>
            )}
            {getPhotoRows(photos).map((row) => (
              <ReportPhotos key={row[0]} photos={row} images={images} />
            ))}
          </ReportSection>
        ))}

        <ReportSection
          title="Leader notes"
          canSplitFirst={
            (visit.leaderNotes[0]?.description.length ?? 0) >
            REPORT_NOTE_MAX_LENGTH
          }
        >
          {visit.leaderNotes.length === 0 && (
            <Text style={REPORT_STYLES.muted}>No leader notes.</Text>
          )}
          {visit.leaderNotes.map((note) => (
            <View
              key={note._id}
              style={REPORT_STYLES.card}
              wrap={note.description.length > REPORT_NOTE_MAX_LENGTH}
            >
              <Text style={REPORT_STYLES.strong}>{note.title}</Text>
              <Text>{note.description}</Text>
              <Text style={REPORT_STYLES.muted}>
                {orEmpty(note.createdByUserDetails?.fullName)} ·{" "}
                {formatDateTime(note.createdAt)}
              </Text>
              <ReportPhotos photos={note.images} images={images} />
            </View>
          ))}
        </ReportSection>

        <View
          style={REPORT_STYLES.section}
          wrap={!((sorLines?.length ?? 0) <= REPORT_KEEP_TOGETHER_ROWS)}
        >
          <ReportTable
            sectionTitle="SOR lines"
            columns={[
              { label: "Code", width: 14 },
              { label: "Description", width: 50 },
              { label: "Unit", width: 12 },
              { label: "Type", width: 12 },
              { label: "Quantity", width: 12 },
            ]}
            rows={(sorLines ?? []).map((line) => [
              line.code,
              line.description,
              getSorUnitLabel(line.unit),
              line.isExtra ? "Extra" : "Contract",
              formatQuantity(line.quantity),
            ])}
            emptyText={
              sorLines
                ? "No SOR lines on this visit."
                : "SOR does not apply: this job has no contract."
            }
          />
        </View>

        <View
          style={REPORT_STYLES.section}
          wrap={
            !((visit.materialsUsed?.length ?? 0) <= REPORT_KEEP_TOGETHER_ROWS)
          }
        >
          <ReportTable
            sectionTitle="Materials used"
            columns={[
              { label: "Material", width: 40 },
              { label: "Amount", width: 12 },
              { label: "Unit", width: 12 },
              { label: "Recorded by", width: 18 },
              { label: "Recorded at", width: 18 },
            ]}
            rows={(visit.materialsUsed ?? []).map((material) => [
              material.title,
              formatQuantity(material.amountUsed),
              getUnitLabel(material.unit),
              orEmpty(material.recordedByUserDetails?.fullName),
              formatDateTime(material.recordedAt),
            ])}
            emptyText="No material recorded."
          />
        </View>

        <View style={REPORT_STYLES.footer} fixed>
          <Text>
            {REPORT_BRAND_NAME} · {visit.code}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
};

export default VisitReportDocument;
