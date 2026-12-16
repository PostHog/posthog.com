---
title: Handling an incident
sidebar: Handbook
showTitle: true
---

## The TL;DR

* If you get paged, acknowledge the page and look at the associated metrics - if it looks even slightly bad and not recovering - **CREATE AN INCIDENT**
* If you notice something broken with the app (not just a bug) - **CREATE AN INCIDENT**
* If you are not sure - **CREATE AN INCIDENT**
* _How?_
  * Click the `Declare incident` button on an alert or do `/inc` in any slack channel
* _What?_
  * Join the incident channel
  * Assign yourself as lead (you can always re-assign later)
  * Share whatever info you have at that time
  * Escalate by bringing in the relevant team, engineers or via incident.io using the options a the top of the channel
  * Update the statuspage if there is any noticeable impact to users

## Raising an incident

![alert-example](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/incidentio_alert_343ed2062b.png)


Incidents are going to happen. If you'd rather watch a Loom, check out an [incident drill Loom recording](https://www.loom.com/share/5603d887624f4981bc089677cb4b8611).


> **Anyone can declare an incident and, when in doubt, you should always raise an incident.** We'd much rather have declared an incident which turned out not to be an incident. Many incidents take too long to get called, or are missed completely because someone didn't ring the alarm when they had a suspicion something was wrong. It's _always_ better to sound an alarm than not.  

To declare an incident, type `/incident` anywhere in Slack. This creates a new dedicated channel for the incident and add a few stakeholders. It will trigger an alert in the #incidents channel so everyone else can be aware. Declaring an incident **doesn't** trigger any external notifications. 

Once an incident is raised an automatic workflow begins that will help you summarize the issue and escalate it appropriately. 

Some things that should definitely be an incident

- `us.posthog.com` (PostHog Cloud US) or `eu.posthog.com` (PostHog Cloud EU) being completely unavailable (not just for you)
- No insights can be created
- Feature flags are not being returned at all, or `/flags` is down
- Any feature is 'down' and users are unable to access their existing data through it (this can be a bug and doesn't have to be an infra incident)
- Various alerts defined as critical, such as disk space full, OOM or >5 minute ingestion lag

Things that _shouldn’t_ be an incident

- Insights returning incorrect data
- Events being < 5-10 minutes behind (E2E ingestion lag)
- Unable to save insights, create feature flags
- Expected disruption which happens as part of scheduled maintenance

> Planning some maintenance? Check the [announcements](/handbook/marketing/product-announcements) section instead.


### Security-specific guidance

Security incidents can have far-reaching consequences and should always be treated with urgency. 
Some examples of security-related issues that warrant raising an incident include:

- Unauthorized access to systems, data, or user accounts
- Detection of malware, ransomware, or other malicious software on company systems
- Suspicious activity on production infrastructure, such as unexpected user logins, privilege escalations, or resource consumption spikes
- Discovery of exposed credentials, sensitive data, or secrets in logs, repositories, or public forums
- Receiving a credible report of a vulnerability or exploit affecting company systems

**When in doubt, err on the side of caution and raise the incident and escalate early!** Better to be safe than sorry.

> **Need to make a security advisory?** We have a page for that with [more detail on the process for security vulnerabilities](/handbook/company/security-advisories). 

### Incident severity

Please refer to the following guidance when choosing the severity for your incident. If you are unsure, it's usually better to over-estimate than under-estimate!

#### Minor

A minor-severity incident does not usually require paging people, and can be addressed within normal working hours. It is higher priority than any bugs however, and should come before sprint work.

Examples

- Broken non-critical functionality, with no workaround. Not on the critical path for customers.
- Performance degradation. Not an outage, but our app is not performing as it should. For instance, growing (but not yet critical) ingestion lag.
- A memory leak in a database or feature. With time, this could cause a major/critical incident, but does not usually require _immediate_ attention.
- A low-risk security vulnerability or non-critical misconfiguration, such as overly permissive access on a non-sensitive resource

If not dealt with, minor incidents can often become major incidents. Minor incidents are usually OK to have open for a few days, whereas anything more severe we would be trying to resolve ASAP.

#### Major

A major incident usually requires paging people, and should be dealt with _immediately_. They are usually opened when key or critical functionality is not working as expected.

Major incidents often become critical incidents if not resolved in a timely manner.

Examples

- Customer signup is broken
- Significantly elevated error rate
- A Denial of Service (DoS) attack or other malicious activity that affects system availability
- Discovery of exposed sensitive data (e.g., credentials, secrets) that could lead to a security breach if not remediated

#### Critical

An incident with very high impact on customers, and with the potential to existentially affect the company or reduce revenue.

Examples

- Posthog Cloud is completely down
- A data breach, or loss of data
- Event ingestion totally failing - we are losing events
- Discovery of an active security exploit, such as a compromised user account or system
- Detection of ransomware, malware, or unauthorized modifications to production systems

## What happens during an incident?

When an incident is declared, the person who raised the incident is the Incident Lead. It's their responsibility to:

- Make sure the right people join the call. This includes the current on-call person (@on-call-global in Slack) and the team responsible for the alert (we have a <PrivateLink url="https://app.incident.io/posthog/settings/workflows/01K7PVWXBB1EWRJB24BBEHYA51">workflow</PrivateLink> which will try to add these people automatically). Optionally, add people from Infra and [the feature owner](/handbook/engineering/feature-ownership) and the <SmallTeam slug="support" />. The <SmallTeam slug="developer-marketing" /> can assist in running communications if required.
- Take notes in the incident channel. This should include timestamps, and is a brain dump of everything that we know, and everything that we are or have tried. This will give us much more of an opportunity to learn from the incident afterwards.
- Update the [status page](#the-posthog-status-page). If the incident happens during business hours, the incident should have a <SmallTeam slug="support" /> [watcher](https://posthog.com/handbook/support/support-incident-response#when-an-incident-is-declared). Support can help review the messaging for clarity. The status page can be updated from:
    - (recommended) the incident Slack channel using `/incident statuspage` (`/inc sp`)
    - the <PrivateLink url="https://app.incident.io/posthog/status-pages/01K71VKZT2KS9HHRMKVX7X1ZP4/overview/now">status page area</PrivateLink> of the incident.io dashboard (only recommended for corrections/modifications - Slack tooling provides better context)

The Incident Lead role is not responsible for fixing the incident, they're responsible for managing it. Sometimes that will be the same person. But if it is too much work for one person, hand over the Incident Lead role to someone else not actively working on the fix.

If customers need to hear from us, [ask for a Comms Lead](#getting-help-from-a-comms-lead). Don't be shy.

<PrivateLink url="https://runbooks.posthog.com">You can find further production runbooks + specific strategies for debugging outages here (internal)</PrivateLink>

### Force-merging a fix

Occasionally the fastest way to stop the bleeding is to ship a fix that can't wait for the normal review and CI gating. The **Force-merge a PR** Slack app is the sanctioned break-glass way to do this — it merges a PR even when branch protection would otherwise block it.

This is for **exceptional cases only**. Take great care, and only reach for it when a fix is genuinely time-critical and waiting on required reviews or checks would prolong customer impact. Any PostHog employee can use it.

To force-merge, open the shortcuts menu in **#dev** (or start typing `/force-`) and pick **Force-merge a PR**, then enter the repo, the PR number or URL, and a reason. Every force-merge is fully audited — it posts to Slack, comments on the PR with who triggered it and why, and is recorded in a tamper-proof log — so be ready to account for it in the [post-mortem](/handbook/engineering/operations/post-mortems).

For the full list of guardrails and what the app will refuse to merge, see [Break-glass: force-merge a PR](/handbook/engineering/development-process#break-glass-force-merge-a-pr).

### The PostHog status page

Our [status page](https://status.posthog.com/) is the central hub for all incident communication. The Incident Lead owns it. Update it with the `/incident statuspage` (`/inc sp`) Slack command.

When you update it, mark the affected component. For example, during an ingestion delay, set `US Cloud 🇺🇸` / `Event and Data Ingestion` to `Degraded Performance`. PostHog's UI then shows a "System status" warning on the right, to users in the affected region only:

<img width="223" alt="status" src="https://github.com/PostHog/posthog.com/assets/4550621/55fb053a-83f4-44c5-ac12-0a5409f4033f" />

If we can't declare a security incident publicly while it's active, add a retroactive status page entry when we disclose it. See [security incidents and data breaches](/handbook/marketing/incident-comms#security-incidents-and-data-breaches).

### Getting help from a Comms Lead

Tell customers about significant incidents, such as the app being partly or fully down, or ingestion delays of 30 minutes or more. Say what's going on and what we're doing about it. For a minor incident, a status page update is usually enough. If customers need an email, [involve a Comms Lead](/handbook/marketing/incident-comms) and [make sure Sales knows](/handbook/growth/sales/communications-templates-incidents).

To ask for a Comms Lead, post in the incident channel and tag `@all-marketers`. This alerts the <SmallTeam slug="developer-marketing" /> and other marketing teams.

For a security incident, agree on public comms with the incident team first. Going public early can tell an attacker that we're onto them. See [security incidents and data breaches](/handbook/marketing/incident-comms#security-incidents-and-data-breaches).

#### When a customer is causing an incident

If we need to update a _specific_ customer, such as an org that's causing an incident, tell them as soon as possible:

- Look up the customer's org in Customer Analytics to see if the org has an Account Exec assigned (`PostHog Default Dashboard` / righthand column, scroll down to `Key Roles`.) If so, let the AE know about the situation early.
- Contact the admins of the impacted organization.
- Use PostHog Support. Ask the customer's assigned person (check Customer Analytics) or the <SmallTeam slug="support">Support team</SmallTeam> to create tickets and handle the comms for you, but don't wait if it's urgent.
- Before you send any comms, check with the Incident Lead. Then share a ticket link in the incident channel.
- If action is needed, take it and tell the user, rather than asking them to do it.
- If we can't take the action, give the user a deadline, and explain what happens if they miss it.
- Keep all communication on one ticket, with everyone relevant.

If an incident means we temporarily limit a _specific_ customer's access, such as to an endpoint, anyone who answers a ticket from that org must know first. Even after we contact the org, some people there may not know, and may open a ticket.

Post in #team-support with the org name and what's been limited — the <SmallTeam slug="support">support team</SmallTeam> will make sure tickets from that org are flagged so anyone replying is aware. Once the org's full access has been restored, let #team-support know so the flag can be removed.

## When does an incident end?

When we've identified the root cause, implemented a fix, and confirmed all customer-facing services have returned to normal. End the incident by typing `/inc close` in the incident channel. Make sure to also mark the incident as resolved on the status page.

## What happens after an incident?

Once the incident is resolved, the Incident Lead should **step away**. Take a walk, go to the gym, have some tea, take a shower. The longer the incident took to resolve, and the more directly customer impacting it was, the more important this is. Bring another team member up to speed, hand off outstanding customer communications, and get your head clear for the post-mortem and followup actions. Anyone else heavily involved in the response should do the same.

In almost all cases, a valid incident will have a post-mortem - check out [Post-mortems](/handbook/engineering/operations/post-mortems) for more details.

