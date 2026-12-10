---
title: Linking HiBob as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: HiBob
---

The HiBob connector syncs your Bob HR data into the PostHog data warehouse. Enter your HiBob Service User credentials to automatically pull your people, payroll, hiring, time off, and goals data into PostHog.

## Prerequisites

Before linking HiBob, create a Service User in your Bob account:

1. In Bob, go to **Settings** > **Integrations** > **Automation** > **Service Users**
2. Create a new Service User and note down the **Service User ID** and **token**
3. Add the Service User to a permission group with read access to the data categories you want to sync (e.g., **People**)

<CalloutBox icon="IconWarning" title="Service Users only" type="caution">

HiBob discontinued legacy API tokens. Only Service User credentials work with this connector. API calls return 403 until your Service User is added to a permission group with the appropriate access.

</CalloutBox>

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and select **HiBob**.
3. Enter your **Service User ID** and **Service User token**.
4. _Optional:_ Add a prefix to your table names.
5. Select the tables you want to import and set a sync frequency.
6. Click **Import**.

Once the sync completes, you can query your HiBob data in PostHog.

## Available tables

| Table                      | Description                                                                       |
| -------------------------- | --------------------------------------------------------------------------------- |
| `employees`                | Employee profiles and HR data, including inactive and offboarded employees        |
| `tasks`                    | Tasks in HiBob, such as onboarding and offboarding tasks                          |
| `employee_lifecycle`       | History of each employee's lifecycle status, such as hire, leave, and termination |
| `employee_employment`      | History of each employee's contract, employment type, and working pattern         |
| `employee_work`            | History of each employee's job title, department, site, and manager               |
| `employee_salaries`        | History of each employee's base pay                                               |
| `employee_deductions`      | History of each employee's payroll deductions                                     |
| `employee_entitlements`    | History of each employee's payroll entitlements                                   |
| `employee_variable_pay`    | History of each employee's bonuses and commissions                                |
| `employee_actual_payments` | Bonuses, commissions, and other one-off payments to each employee                 |
| `employee_dependents`      | Each employee's dependents                                                        |
| `employee_right_to_work`   | Each employee's right to work documents, such as visas and work permits           |
| `employee_equities`        | Each employee's equity grants                                                     |
| `candidates`               | Candidates in Bob Hiring                                                          |
| `applications`             | Applications that link a candidate to a job opening                               |
| `job_openings`             | Job openings in Bob Hiring, including archived openings                           |
| `interviews`               | Interviews for applications, with their schedule, interviewers, and status        |
| `offers`                   | Offers made to candidates, with their status, salary, and start date              |
| `time_off_calendars`       | The holiday calendar that applies to each employee                                |
| `time_off_request_changes` | Changes to time off requests in the last 180 days                                 |
| `time_off_policy_types`    | Time off policy types, such as Holiday or Sick                                    |
| `time_off_policies`        | Time off policies, with their allowance and booking rules                         |
| `named_lists`              | Items in each company list, used to resolve list values on employee records       |
| `employers`                | Employers (legal entities) in your company settings                               |
| `work_locations`           | Work locations for each employer                                                  |
| `skills`                   | Skills in the skills catalog that were created through the HiBob API              |
| `skill_proficiency_levels` | Proficiency levels for skills                                                     |
| `job_roles`                | Job roles in the job catalog                                                      |
| `job_families`             | Job families in the job catalog                                                   |
| `goals`                    | Goals, with their owner, dates, status, and progress                              |
| `goal_key_results`         | Key results for each goal, with their target and current value                    |

All tables use **full refresh** syncing, which re-imports all records from HiBob on every sync. HiBob doesn't expose updated-at filters on employees, so incremental syncing isn't available.

`time_off_request_changes` only holds changes from the last 180 days, because HiBob only returns changes from the last six months.

Employee data is returned with human-readable values – list and reference fields are flattened into readable strings rather than raw IDs.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
