---
title: Incident comms
sidebar: Handbook
showTitle: true
---

> These guidelines are for the <SmallTeam slug="developer-marketing" /> and anyone else who runs comms during an incident.
> For engineers, we have additional guidance on [how to declare and handle an incident](/handbook/engineering/operations/incidents).
> For GTM workflows and templates, see the [communication templates for incidents](/handbook/growth/sales/communications-templates-incidents).

Incidents happen. Each one is different and not all incidents require comms, but when they do we need to have clear processes in mind.

For this reason we've kept our guidelines as flexible as possible and focused on providing high-level guidance and responsibilities. In the event that an incident occurs we trust each others' judgment on when to adhere or deviate from these guidelines.

Checklist
---------

1.  Join the incident channel and say that you're the Comms Lead.
2.  Find out the impact on each product.
3.  Decide if we need comms. If we do, [start a comms plan](#before-you-send).
4.  Make sure Support has the latest updates.
5.  For a security incident, read [security incidents and data breaches](#security-incidents-and-data-breaches) first.

Appointing a Comms Lead
-----------------------

PMMs in the <SmallTeam slug="developer-marketing" /> handle customer comms during and after an incident.

-   If the incident affects one product and that product has a PMM, that PMM is the Comms Lead.
-   If not, the available PMMs choose one Comms Lead and name them in the incident channel.

The Comms Lead:

-   Creates a comms plan: who we talk to, what we say, and when.
-   Owns any large-scale communication to users.
-   Coordinates with the <SmallTeam slug="support" />, Sales, and Customer Success, so we don't duplicate or contradict each other.

> **Oh no, all the PMMs are on holiday or asleep!**
> The Incident Lead can appoint a Comms Lead from the <SmallTeam slug="editorial" /> or another team. If they don't, the <SmallTeam slug="blitzscale" /> appoints one.

What the Comms Lead doesn't do
------------------------------

-   **Update the status page.** The Incident Lead owns it.
-   **Update VIP customers.** Sales handles this.
-   **Give technical support to users.** The <SmallTeam slug="support">Support team</SmallTeam> handles this.
-   **Make technical decisions about the incident.** The Incident Lead makes them.

Guidelines for Comms Leads
--------------------------

-   **Put clarity, certainty, and consistency ahead of speed.** Before anything goes out, make sure we're clear on the cause, certain of the fix, and consistent in our language. Incidents change often and comms may need corrections, so it's better to be slower and right. The status page and support tickets cover the early phase.

-   **Identify the impact on each product.** Always check feature flags, experiments, and workflows, and ask if any data is lost or only delayed.

-   **Default to transparency, not overcommunication.** Only send comms when there's a definite impact and a clear story to tell. Target **owners and admins in impacted orgs**, not everyone.

-   **Use the status page as the main public channel.** Point users there. Emails and social posts are the exception. A published post-mortem replaces the status page as the source of truth.

-   **Wait until the incident is resolved, or the post-mortem is published, before you send broad comms.** The post-mortem is the backbone of any wider comms. Only communicate earlier if there's a strong need.

> **Handling a security incident?** See [security incidents and data breaches](#security-incidents-and-data-breaches).

What does the Comms Lead do?
----------------------------

The Comms Lead owns *how* we talk about the incident, not the fix.

-   **Join the incident channel and make your role clear.**
-   **Stay in the loop without adding noise.** Read the summaries and updates. Don't ask for updates just to check in. Only jump in when you need information for comms.
-   **Check the status page.** Make sure the Incident Lead updates it at least every six hours, that it describes the current impact, and that they close it when the incident ends.
-   **Decide if we need outbound comms.** If we do, follow the steps in [before you send](#before-you-send).
-   **Keep Sales and Support up to date.** These teams take the brunt of the customer response, so give them what they need to reply. If needed, set up a canvas or a coordination thread with the Support team lead. For major and security incidents, approve new answers in Support's [customer FAQ](/handbook/support/support-incident-response#the-customer-faq).
-   **Hand over when you go offline.** For a long incident, write a short handover summary and line up someone to cover comms. You can coordinate this in a team channel, but post the handover in the incident channel too.
-   **Support the post-mortem.** For major and critical incidents, help the Incident Lead shape and review it. Then use it as the reference for all follow-up comms, rather than writing new explanations.

The Comms Lead's job is to keep communication **accurate, calm, and useful**, and to reduce noise, not add to it.

Before you send
---------------

1.  **Create a comms plan** as an issue in an internal repo. <PrivateLink url="https://github.com/PostHog/company-internal/issues/2431">Here's an example for a critical incident</PrivateLink>.
2.  **Name one Blitzscale approver.** Pick one member of the <SmallTeam slug="blitzscale" />, such as <TeamMember name="Tim Glaser" />, <TeamMember name="Ben White" />, or <TeamMember name="Charles Cook" />. Agree early which comms they want to approve. They always have final approval on any public disclosure or post-mortem. One clear decision maker stops drafts waiting on several people.
3.  **Keep drafts and approvals in one comms thread** in the incident channel, so they don't bury the engineering work. Link the drafts from the comms plan, so the Incident Lead or engineers can fact-check them.
4.  **Write in plain English, and lead with the impact.** Avoid status-speak. Use the [communication templates for incidents](/handbook/growth/sales/communications-templates-incidents) as a reference.
5.  **Build emails** with the <PrivateLink url="https://us.posthog.com/project/2/skills/posthog-email-maker?owner_id=3301">PostHog Email Maker</PrivateLink> skill. See [building emails in Workflows](/handbook/marketing/email-comms#building-emails-in-workflows).
6.  **For major and critical incidents,** [include the affected organization name](#including-the-organization-name-in-incident-emails).
7.  **If test sends are off,** check each version of the email with **Preview as** in the Workflows email editor, using a real person for each Liquid branch.

When you send
-------------

1.  **Use email, not social posts.** Social posts can make an incident worse.
2.  **Point users to the status page or the post-mortem** as the source of truth.
3.  **Post the broadcast link** in #team-support and #group-cs-sales-support, and tag `@critical-customer-comms` so GTM managers see it.

Large or linked incidents
-------------------------

> You only need this section for many wide-scale incidents at once, or a large breach.

Large incidents are stressful and tiring. There's a lot of technical detail to follow and a lot of stakeholders to manage, and it's tempting to send comms quickly. Stay calm, and put clarity, certainty, and consistency ahead of speed. If users know about the incident, or are likely to find out, make sure there's a holding message on the status page, updated at least every six hours.

-   **Open an overview channel on day one.** Use one channel for all the linked incidents, such as `#security-incident-overview`. Add the Incident Lead, the Comms Lead, relevant members of the <SmallTeam slug="blitzscale" />, the <SmallTeam slug="support">Support</SmallTeam> and <SmallTeam slug="security">Security</SmallTeam> team leads, and <TeamMember name="Hector Rodriguez" />. Hold a daily call if needed.
-   **Keep one Blitzscale approver for all the incidents,** so there's one clear decision maker.
-   **Use one comms plan issue for all the incidents,** and link it in the overview channel. For each incident, list the Comms Lead, the security contact, the audience and its size, and whether it's publicly declared. It shows who owns what after handovers, and who gets emails from more than one incident.

Security incidents and data breaches
------------------------------------

-   **Agree on timing with the Incident Lead.** Going public early can tell an attacker we're onto them. We usually tell affected users first, and publish once every known way in is closed. The exception is when users can act to reduce their risk, as in the [Shai-Hulud attack](/blog/nov-24-shai-hulud-attack-post-mortem). Then tell them immediately, with clear steps.
-   **Get a legal review.** <TeamMember name="Hector Rodriguez" /> must review all comms about a data breach or privacy violation, and any comms that may involve contacting the authorities. Don't commit to working with the authorities without his approval.
-   **Ask the Incident Lead to add a retroactive status page entry.** If we can't declare the incident publicly while it's active, they add it as a retroactive incident when we disclose it. This keeps our public incident history complete. We don't notify subscribers, because affected users already get emails through the disclosure.
-   **Publish the post-mortem on the blog,** and add a [security advisory](/handbook/company/security-advisories) that links to it. [PostHog got attacked](/blog/posthog-attack-dec-2026) and the [Shai-Hulud post-mortem](/blog/nov-24-shai-hulud-attack-post-mortem) are good examples.
    -   Start with a TL;DR, then cover what happened, what it means for users, and what we're doing about it.
    -   Give a detailed timeline of the attack and our response.
    -   Be open about the impact, what went well, and what we could have done better.
    -   Take responsibility, and say sorry for our lapses.
    -   Publish under the PostHog Security Team author (`posthog-security-team`).
    -   Don't use a hog in the header image. A text-only header reads as more serious.
    -   Set `hideAbout: true` in the frontmatter. It hides the "About PostHog" footer that every blog post gets, which reads as a sales pitch under an apology.
-   **Tell the company how to use the post.** When it goes live, share guidance like this internally:

    ```
    - If you're in Sales or Support, you can use the blog post and Support's customer FAQ with customers, at your discretion.
    - If you're not, don't share the post on social or comment on it publicly. Marketing monitors social and replies if needed.
    - If someone contacts you about it, ask them to contact Support in the app, or security@posthog.com.
    - If press or influencers reach out, raise it in the overview channel. Don't reply.
    ```

Including the organization name in incident emails
--------------------------------------------------

Many people work across several PostHog organizations. Bulk emails should say which organization was affected, so users can check the right billing settings and similar. Do this for major and critical incidents. For smaller ones, use your judgment. There's no automatic way to do it:

1.  Export the list of affected users, with the affected organization name for each.
2.  If a user is affected under more than one organization, join the names into one value ("Org 1 and Org 2"), rather than sending one email per org.
3.  Save the name to each person as a person property with a unique name, such as `incident_123_org_name`.
4.  Pull it into the email with [Liquid](/docs/workflows/email/liquid), and set a fallback that should never appear: `{{ person.properties.incident_123_org_name | default: 'your organization' }}`.

Validating the export is the slow part, so leave time for it. Then use **Preview as** in the Workflows email editor for a user or two, to check that the org names are correct.
