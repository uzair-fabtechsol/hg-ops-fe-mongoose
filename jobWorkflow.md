# Roofing Job Workflow: Start to Finish

Everything in the app revolves around the job. This file explains what each role does on a roofing job, from setup to the closed job. It covers roofing only (no scaffolding), for both Connect (LBS) jobs and private jobs.

Sources: the role specs in `initial-project-files/roles/` and the job API guides in `docs/api-integration-guides/`.

## Short version

- The job moves through four roles, in this order: Administrator, Roofing Planner, Roofing Team Leader (with the Operative), then Accounts. Directors watch the money, and the Planner closes the job.
- Only the Administrator and Planner parts are built on the live backend. The tablet and Accounts parts are the plan, and the frontend still shows sample data for them.

## Step 1: Administrator sets up (before any job exists)

- Creates the company (Houston Group Roofing).
- Creates users and assigns roles: planners, team leaders, operatives. Sets each operative's hourly rate.
- Saves the roofing gang setting (max members, understaffed threshold), then creates the gangs (R1 to R6) with a leader and members.
- Creates clients. A client linked to the company is "platform" (Connect) or "private".
- Creates the SOR lines (the price list) for the company.
- Creates the priority rules (for example 24-hour emergency, 7-day, 28-day).
- Creates the contract for a platform client. A contract has a reference, start and end dates, and the SOR lines it covers.
- The Administrator does not touch jobs. The job API refuses the administrator role.

## Step 2: Roofing Planner creates the job

- Connect (LBS) job. A work order email arrives from Connect and the planner types it in:
  - the Connect reference (it starts from the contract's reference)
  - company, client and contract
  - address, location on the map and priority
  - the client due date (required) and an optional planned due date
  - the price comes from the contract's SOR lines, so there is no fixed price
- Private job. A customer rings the office. The planner enters:
  - company, client, address, location and priority
  - a fixed price in pounds
  - no Connect reference and no contract
- The job is saved with status `new`, and it appears in the planner's "waiting for a gang" list. A duplicate Connect reference is meant to be refused (this is in the spec).

## Step 3: The same Planner allocates the job

- The planner assigns an active roofing gang of the job's company. The job becomes `allocated`.
- The planner can change the gang later (the job stays `allocated`) or unassign it (the job goes back to `new`).
- The planner can edit the job. Changing the priority or a due date needs a reason.
- Every priority, due date and gang change is recorded and shown in the job's change history.

## Step 4: The same Planner plans visits

- A job can need more than one trip. For each trip the planner creates a visit with a date and notes.
- The visit takes the job's gang and a number for that gang's day.
- A visit outside the contract dates or after the due date is flagged "Out of range" but still saved.
- The planner can change or delete a visit while it is still `planned`.
- A job with visits can't change its company or contract, and can't be deleted.

## Step 5: Roofing Team Leader does the work (tablet, planned)

- Signs in with employee ID and PIN, and clocks in at HQ.
- Sees today's jobs for the gang in order, starts the job (this starts the visit clock for both members) and completes the safety questions (RAMS). A critical "No" blocks the job and alerts the planners.
- Takes before and after photos, writes notes, records materials, and records the SOR quantities done.
- Ends the visit with an outcome: Completed, Temporary or first fix watertight, Variation required, Scaffolding required, No access, or Unsafe or other (with a note).
- The Roofing Operative helps: photos, notes and materials. They never start or end visits and never see pay or margin.
- A Variation, No access or Unsafe outcome sends a request back to the planner.

## Step 6: Planner reviews and closes

- Handles what came back: a follow-up visit for No access or Unsafe, a variation request, or a RAMS review.
- Reviews the completed visits (photos, SOR, materials, time, outcome), then verifies the job. Verified jobs can be exported once.
- If something is wrong, the planner makes an audited correction.
- On Fridays the planners approve the weekly CIS timesheets.

## Step 7: Accounts and Director (planned)

- Accounts downloads the Xero CSV of verified roofing jobs. Each job exports once. Accounts can't change job data; wrong figures go back to the planner.
- Accounts applies the CIS deductions to approved timesheets. Payment happens outside HG-Ops.
- Directors see the job costs and margin, which no other role sees. They don't approve roofing jobs. Scaffolding billing batches are their approval.
- The Administrator comes back only for setup changes, and for the audit log, which records everything.

## Where the app stands

- Built with the real API: the Administrator setup, the Planner creating, editing, assigning and deleting jobs, and the visit create, list, view, update and delete.
- Not built yet: the tablet flow (Start Job, RAMS, photos, outcome), the planner's review and verify, variations, timesheets, and Accounts exports. Those screens use sample data.
- The job status moves only to `new` and `allocated` today. Nothing in the APIs moves a job to `inProgress` or `completed`.

## Open points

- The PDFs in `initial-project-files/` hold the original lifecycle diagrams. They were not read for this file, only the role markdown files.
- The role specs list open points. Who records credit notes (Planner or Accounts) and how the private job's customer approval is stored are unconfirmed.
- A private job and a Connect job differ only in how the job is created and priced. After creation they follow the same steps.
