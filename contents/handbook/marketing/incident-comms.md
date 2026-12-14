---
title: Incident comms
sidebar: Handbook
showTitle: true
---

> These guidelines are for marketers who support engineering during incidents.
> For engineers, we have additional guidance on [how to declare and handle an incident](/handbook/engineering/operations/incidents).
> For GTM workflows and templates, see the [communication templates for incidents](/handbook/growth/sales/communications-templates-incidents).

Incidents happen. Each one is different and not all incidents require comms, but when they do we need to have clear processes in mind.

For this reason we've kept our guidelines as flexible as possible and focused on providing high-level guidance and responsibilities. In the event that an incident occurs we trust each others' judgement on when to adhere or deviate from these guidelines.


Appointing a Comms Lead
-----------------------

During and following an incident, Product Marketing Managers (PMMs) generally assume responsibility for handling customer communication at a broad level.

- If an incident is focused on a particular product and that team has a PMM focused on it, that PMM typically takes responsibility and becomes the Comms Lead.
- If this is unclear or there's no dedicated PMM, then ownership should be decided by the available PMMs  and a single Comms Lead should be clearly designated in the incident channel.

The role of the Comms Lead typically involves planning how we will respond at a high level by:

-   Creating a simple comms plan (who we talk to, what we say, and when).
-   Taking ownership of any large-scale communication to users.
-   Coordinating with Support, Sales, and Success so we don't duplicate or contradict each other.

> **Oh no --- all the PMMs are on holiday or asleep!**
> If this happens, the incident lead may appoint a Comms Lead from [the Content Team](/teams) or another team. If the incident lead fails to appoint a Comms Lead, [Team Blitzscale](/teams) should appoint someone to lead Comms. 

Guidelines for Comms Leads
--------------------------

These are principles to keep in mind during any incident:

-   **Identify the per-product impact.**
    This helps scope the customer impact. Always clarify the impact on feature flags, experiments, and workflows especially. It's always worth asking how it impacts each product and if any data is lost, or merely delayed.

-   **Don't rush external comms.**
    It's better to be slower and correct than fast and wrong. The status page and support tickets usually cover the early phase while details are changing quickly.

-   **Default to transparency, not overcommunication.**
    We shouldn't send comms unless there's a definite impact and a clear story to tell. If we do send external comms, target **owners and admins in impacted orgs** where possible, rather than being too noisy.

-   **Use the status page as the primary public channel.**
    The status page should be the main place we direct users to during an incident. Extra channels (emails, social posts) are the exception, not the rule. If a post-mortem is created, this supersedes the status page.

-   **Aim not to send broad customer comms until an incident is resolved or a post-mortem is published.**
    Major or critical incidents will often have a public post-mortem – this should usually be the backbone of any wider comms. Don't communicate before resolution unless there is a strong need.

> **When handling a security incident:** align with the incident lead in the incident Slack channel about public communication of security issues before proceeding. E.g. it could make sense to hold back communication of an attack publicly, as this could make the attacker aware that we are investigating already. This could it make harder for us to stop this attack for good. However, in some cases of data breach and security incidents, like the [download of malicious packages](/blog/nov-24-shai-hulud-attack-post-mortem), it is better to notify users immediately, in case the incident lead has identified that **users can take action to prevent the malicious packages from spreading further.** 


What does the Comms Lead do?
----------------------------

At a high level, the Comms Lead is responsible for *how* we talk about the incident, not for fixing it. In practice, that usually means:

-   **Join the incident channel immediately and make your role clear.**
-   **Stay in the loop without adding noise.**
    Read the summaries and updates, follow the thread, and avoid asking for updates just to "check in". Only jump in when you need information for comms, or have a specific ask.
-   **Make sure the status page is accurate and up to date.**
    Check-in periodically to ensure the status is updated at least once every six hours, that the current impact is accurately described, and that the incident is closed when needed. [The Incident Lead](/handbook/engineering/operations/incidents) is responsible for these updates. 
-   **Decide whether we actually need outbound comms.**
    If we do, you should put together a plan for doing so (below).
-   **Draft, coordinate, and send any messages.**
    When we *do* decide to communicate:

    -   Create a comms plan to coordinate the response. This should be an issue in an internal repo. <PrivateLink url="https://github.com/PostHog/company-internal/issues/2431">Here's an example comms plan for a critical incident</PrivateLink>.
    -   Share comms drafts in the incident channel and on the comms plan for quick fact-checks from the incident lead or engineers.
    -   Keep messages in plain English, impact-first, and avoid status-speak. Use existing [communication templates for incidents](/handbook/growth/sales/communications-templates-incidents) as a reference.
    -   By default, communicate through email rather than in social posts. Social posts can exacerbate an issue.
    -   Direct users to the status page or post-mortem (if available) as the source of truth. 
    -   For major and critical incidents, [include the affected organization name in the email](#including-the-organization-name-in-incident-emails).
    -   Build emails with the <PrivateLink url="https://us.posthog.com/project/2/skills/posthog-email-maker?owner_id=3301">PostHog Email Maker</PrivateLink> skill. See [building emails in Workflows](/handbook/marketing/email-comms#building-emails-in-workflows).
    -   If test sends aren't available, check every version of the email with **Preview as** in the Workflows email editor. Pick a real person for each Liquid branch.
    -   Keep drafts and approval requests in one comms thread in the incident channel, so they don't bury the engineering work. If the incident runs for days, start a new thread each day. If a thread affects another incident, forward it to that incident's channel.
    -   When an email goes out, post the broadcast link in #team-support and #group-cs-sales-support, and tag `@critical-customer-comms` so GTM managers see it.
     > **When do we need to notify users immediately?** For security incidents, like the [download of malicious packages](/blog/nov-24-shai-hulud-attack-post-mortem), in case the incident lead has identified that users can take action to reduce their risk, we should notify users immediately with clear steps how to act on their side. Product downtime that doesn't involve security breaches/attacks should be addressed after the incident is closed and we have the context needed to inform users.

-   **Support the post-mortem process.**
    For major/critical incidents you may need to help shape and review the post-mortem with the incident lead and approvers (Tim and/or Ben, and Charles). Once published, use the post-mortem as the primary reference for any follow-up comms (emails, service messages, etc.), rather than rewriting multiple different explanations.
    > **After a data breach/security incident** the comms lead should contribute to the post-mortem by transparently addressing the impact, what went well, and what could have gone better. 
-   **Keep Sales and Support teams notified of impact.**
    Often these teams are dealing with the brunt of the customer response and your goal should be support them by giving them the information they need to respond effectively. Make sure Support has the latest updates. If needed, set up a canvas or a separate coordination thread with the Support team lead. For major and security incidents, review and approve new answers in Support's [customer FAQ](/handbook/support/support-incident-response#the-customer-faq).
-   **Handover to another Comms Lead, if needed.**
    Most comms can be handled quickly, but in the event of a long-running issue you should develop a plan to handover or continue monitoring the incident status.

These steps are a starting point, not a script. In practice, the Comms Lead's job is to keep communication **accurate, calm, and useful** --- and to reduce noise, not add to it.

Large or linked incidents
-------------------------

> You only need this section when several linked incidents need comms at the same time, or for a wide-scale breach.

-   **Open an overview channel on day one.** Use one channel for all the linked incidents, such as `#security-incident-overview`, and hold a daily call. [Team Blitzscale](/teams) or the lead of the main incident opens it.
-   **Name one Blitzscale approver for all comms.** They sign off every email and the public post. Go higher only when they ask.
-   **Use one comms plan for all the incidents (recommended).** For each incident, list the Comms Lead, the security contact, the audience and its size, the status, and the broadcast link. It shows who owns what after handovers, and who gets emails from more than one incident.

Security incidents and data breaches
------------------------------------

-   **Hector reviews breach comms.** Hector must review all comms about a data breach, and any comms that may involve the authorities. Don't commit to working with the authorities without his approval.
-   **Add a retroactive status page entry.** If we couldn't declare the incident publicly while it was active, add it to the status page as a retroactive incident when we disclose it. This keeps our public incident history complete. Don't notify subscribers: these incidents usually have their own disclosure flow, so affected users already get their own emails.
-   **Publish the disclosure on the blog.** Then add an advisory to [security advisories](/handbook/company/security-advisories) that links to it.
-   **Write it carefully:**
    -   Say sorry.
    -   Lead with what happened, what it means for users, and what we're doing about it. Put any wider context after that.
    -   "Attack" is fine. We don't need to call it a breach.
    -   Don't use a hog. A header with only text shows we're taking it seriously.
-   **Tell the company how to use the disclosure.** When it goes live, share guidance like this:
    -   If you're in Sales or Support, you can use the blog post and Support's customer FAQ with customers, at your discretion.
    -   If you're not in these teams, don't share the post on social or comment on it publicly. Marketing monitors social and replies if needed.
    -   If someone contacts you about it, ask them to contact [Support](https://app.posthog.com/home#supportModal) or [security@posthog.com](mailto:security@posthog.com).
    -   If press or influencers reach out, raise it in the overview channel. Don't reply to them.

Including the organization name in incident emails
--------------------------------------------------

Plenty of people work across several PostHog organizations. Bulk emails should say which organization was affected, so users can easily check their billing settings, etc. It's worth doing for major and critical incidents — for anything smaller, use your judgement. There's no automatic way to do this, so it takes some manual setup. 

1.  Export the list of affected users, with the affected organization name for each.
2.  If a user is affected under more than one organization, join the names into one value ("Org 1 and Org 2") rather than sending them one email per org.
3.  Save the name to each person as a person property with a unique name, such as `incident_123_org_name`.
4.  Pull it into the email with [Liquid](/docs/workflows/email/liquid), and set a fallback that shouldn't ever appear: `{{ person.properties.incident_123_org_name | default: 'your organization' }}`.

Validating the export is the slow part of this, so leave time for it. Once you're all set, use **Preview as** in the Workflows email editor for a user or two, to make sure the org names are correctly shown to their owners.

What does the Comms Lead not do?
----------------------------

The Comms Lead is typically not responsible for:

- **Updating the Status Page.** This should fall to the Incident Lead. 
- **Updating VIP customers.** This usually is best handled by the Sales team. 
- **Providing technical support to users.** They can leave that to the <SmallTeam slug="support">Support team</SmallTeam>. 
- **Making technical decisions about the incident.** The Incident Lead will handle this. 
