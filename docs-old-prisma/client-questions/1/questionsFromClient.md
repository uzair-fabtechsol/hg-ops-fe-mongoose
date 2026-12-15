# Questions for the Client

## 1. Which roles should have an hourly rate?

The current roles are:

- Administrator
- Director
- Roofing Planner
- Scaff-Ops Controller
- Accounts
- Roofing Team Leader
- Roofing Operative
- Scaffolding Operative
- Ops Leader (Pre-Surveys)
- Wallboard

At present, an hourly rate can be set only for the Roofing Team Leader, Roofing Operative, Scaffolding Operative and Ops Leader (Pre-Surveys) roles. Is this correct, or should any role be added or removed?

## 2. What is the exact structure of a gang?

We have limited information about gangs. At present, our structure is a gang of two people: a leader and an operative.

- A roofing gang has a Roofing Team Leader and a Roofing Operative.
- A scaffolding gang has a leader and a Scaffolding Operative.
- Either position can be left empty.
- A gang can be flagged when a member is off and nobody is covering.
- Changes to the members of a gang can be kept in a history. Temporary cover does not change the regular members.

The exact details we plan to store for each gang are shown below.

### Roofing gang

```json
{
  "roofingGang": {
    "id": "Unique record number",
    "gangCode": "Gang code, unique among roofing gangs",
    "companyId": "Company the gang belongs to",
    "roofingTeamLeaderId": "Leader, can be empty",
    "roofingOperativeId": "Operative, can be empty",
    "status": "active (default) or inactive",
    "flag": {
      "offUserId": "Member who is off with no cover",
      "reason": "Why they are off",
      "startDate": "When it starts",
      "endDate": "When it ends, empty means until further notice",
      "flaggedByUserId": "Who raised the flag"
    },
    "createdAt": "Date created",
    "updatedAt": "Date last updated"
  },
  "roofingGangHistory": {
    "id": "Unique record number",
    "roofingGangId": "Gang that changed",
    "position": "leader or operative",
    "fromUserId": "Person replaced, empty when filling an empty position",
    "toUserId": "Person taking over, empty when nobody covers",
    "startDate": "When the change starts",
    "endDate": "When it ends, empty for a permanent change",
    "reason": "Reason for the change",
    "changedByUserId": "Who made the change",
    "createdAt": "Date created",
    "updatedAt": "Date last updated"
  }
}
```

### Scaffolding gang

```json
{
  "scaffoldingGang": {
    "id": "Unique record number",
    "gangCode": "Gang code, unique among scaffolding gangs",
    "companyId": "Company the gang belongs to",
    "scaffoldingLeadId": "Leader, can be empty",
    "scaffoldingOperativeId": "Operative, can be empty",
    "status": "active (default) or inactive",
    "flag": {
      "offUserId": "Member who is off with no cover",
      "reason": "Why they are off",
      "startDate": "When it starts",
      "endDate": "When it ends, empty means until further notice",
      "flaggedByUserId": "Who raised the flag"
    },
    "createdAt": "Date created",
    "updatedAt": "Date last updated"
  },
  "scaffoldingGangHistory": {
    "id": "Unique record number",
    "scaffoldingGangId": "Gang that changed",
    "position": "leader or operative",
    "fromUserId": "Person replaced, empty when filling an empty position",
    "toUserId": "Person taking over, empty when nobody covers",
    "startDate": "When the change starts",
    "endDate": "When it ends, empty for a permanent change",
    "reason": "Reason for the change",
    "changedByUserId": "Who made the change",
    "createdAt": "Date created",
    "updatedAt": "Date last updated"
  }
}
```

The `flag` is empty when the gang is not flagged.

Please confirm:

1. Is this structure correct for both types of gang?
2. Does a scaffolding gang have a leader? If so, who can be the leader, as there is no separate scaffolding leader role?
3. Can a scaffolding gang have more than one operative? If so, how many?

## 3. Do any clients use both companies?

Are any of your clients customers of both the roofing company and the scaffolding company?

## 4. Are RAMS prepared for each job, or once for all jobs?

We are currently working on this assumption: the administrator creates one set of Yes/No safety questions that applies to all jobs, and the Roofing Team Leader answers them before starting work on each job.

Is this correct, or does each job need its own RAMS? If each job needs its own, who prepares it?

## 5. Does every job belong to a contract?

Does each job depend on a contract, or can there also be independent jobs that are not linked to any contract?

## 6. Do the RAMS and the scaffolding checklist work in the same way?

We are currently working on these assumptions:

- The leader of each gang answers the safety questions.
- For a roofing gang, these are called the RAMS.
- For a scaffolding gang, they are called the scaffolding checklist.
- Both work in exactly the same way and hold the same details. Only the name is different.

Is this correct? If not, how do they differ, and who answers each one?

## 7. How do you manage Connect jobs and private jobs?

### What we have built so far

- **SOR lines:** each one is a type of work, with a code, description, unit and rate. It belongs to one company.
- **Contracts:** each contract is for one client and one company, and has a unique reference, a description, a start date and an end date.
- **Selecting SOR lines:** at least one SOR line from the same company must be selected when the contract is created.
- **Rates:** the contract keeps its own copy of the selected lines, so a later rate change does not affect it.
- **Changes:** at present, a contract cannot be changed after it is created.

### What we plan for Connect jobs

Jobs are not built yet. Our plan is:

1. Create new SOR lines, or use existing ones.
2. Create a contract and select its SOR lines.
3. Create a job based on that contract.

The contract acts as a blueprint, and the job is the actual work. The job takes its details from the contract.

### Our question

Is this plan correct for Connect jobs? Please also explain, step by step, how you manage each of the following today, from receiving the job to completing it:

- Roofing jobs from Connect
- Scaffolding jobs from Connect
- Private roofing jobs
- Private scaffolding jobs

For each one, does the job need a contract and SOR lines, and how is its price decided?

Also, can one job have several visits, with details kept for each visit, or is there only one visit per job (1 job = 1 visit)?

## 8. How is the priority of jobs managed?

How do you decide the priority of a job, who sets or changes it, and does each priority have a target number of days?
