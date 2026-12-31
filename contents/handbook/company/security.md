---
title: Security & Privacy
sidebar: Handbook
showTitle: true
---

It is critical that everyone in the PostHog team follows these guidelines. We take people not following these rules very seriously - it can put the entire company and all of our users at risk if you do not.

## Overview

We maintain a robust security program that follows best practice in order to meet the needs of our PostHog Cloud customers, making PostHog the ideal solution for customers who have GDPR, SOC 2, or CCPA obligations themselves. PostHog Cloud customers own the data they send to us for processing. We collect and analyze data about the use of PostHog Cloud by our customers, but that data does not include the user data that customers send to us to process on their behalf. 

This page covers SOC 2, GDPR, and CCPA compliance.

For information about security advisories and CVEs, see our [advisories & CVEs page](/handbook/company/security-advisories).

## Multi-factor authentication 

All team members are required to enable multi-factor authentication (MFA) on their accounts. **Passkeys are the preferred method** for securing all accounts — they are phishing-resistant, easy to use, and supported by most major services including Google Workspace, GitHub, 1Password, and macOS.

Please set up passkeys for Google Workspace and GitHub at the very least. If you are new, please do this within your first week so you don't get locked out.

It is recommended to have most passkeys saved in 1Password itself, which will allow you to use them from your phone.

### Yubikeys

We previously required all employees to purchase and configure two Yubikeys. These have been replaced with passkeys, and Yubikeys are no longer required nor recommended.

## Signed commits

Every commit pushed to a PostHog repository must be cryptographically signed. An org-wide GitHub ruleset enforces this on all branches, so we can verify who authored a commit instead of trusting the `Author` field, which anyone can set. Engineers should [set up commit signing](/handbook/engineering/security/best-practices#commit-signing) in their first week.

## Mobile device management (MDM)

We use [Fleet](https://fleetdm.com/) to manage all of our laptops. It applies targeted policies that raise the security baseline of every device, including:

- minimum password length
- screen lock
- auto-install of software updates
- auto-provisioning of software like 1Password
- absence of static SSH keys on the filesystem

We also use Fleet to investigate supply chain attacks, for example to see whether any laptops have been exposed to a malicious package or browser extension.

We chose Fleet because they are open source and a [transparent](https://fleetdm.com/better) company. In the same spirit, all of the policies we provision are stored in git at <PrivateLink url="https://github.com/PostHog/fleet-gitops">PostHog/fleet-gitops</PrivateLink>. Any employee can see the same data our <SmallTeam slug="security">security team</SmallTeam> sees by clicking the Fleet icon in the macOS menu bar and choosing "My device".

Fleet does not see:

- your screen
- your messages or photos
- what you type
- which URLs you visit

## SOC 2
import SOC2 from './_snippets/soc2.mdx'

<SOC2 />

These policies are also relevant for GDPR (see below). 

## GDPR

For the purposes of GDPR, customers use PostHog in one of two ways:

- PostHog Cloud
- Self-hosting a hobbyist PostHog instance

If a customer is using PostHog Cloud, then PostHog is acting as **Data Processor** and the customer is the **Data Controller**. We have some GDPR obligations to the customer's end users here. 

If a customer is self-hosting PostHog then they are both the **Data Processor** _and_ the **Data Controller** because they are responsible for their PostHog instance. We do not have access to any of their user data, so we do not have specific GDPR obligations to the customer's end users here. 

### PostHog's obligations as a Data Processor

We have reviewed our architecture, data flows and agreements to ensure that our platform is GDPR compliant. PostHog Cloud does not directly interact with our customers’ end users, nor does the platform automatically collect personal data. However, our customers might collect and send personal data to PostHog for processing. 

PostHog does not require personally identifiable information or personal data to perform product analytics, and we provide extensive controls for customers wishing to minimize personal data collection from their end users. We provide separate guidance for our customers on how to use PostHog in a GDPR-compliant way in our [Docs](/docs/privacy/gdpr-compliance). 

**Technical and Organizational Measures ('TOMs')**

- We maintain an extensive security policies to ensure we are managing data responsibly - [see above](/handbook/company/security#policies).  
- We enter into Data Processing Agreements ('DPAs') with PostHog Cloud customers when requested - [you can generate a DPA here](/dpa). We maintain a register of all DPAs we have entered into. 
- Customers can choose whether to host data on our AWS servers in the EU (eu-central-1 in Germany) or the US (us-east-1 in Virginia). If data transfer is required from the United Kingdom, EU, or EEA to our US based AWS environment, we rely on [EU Standard Contractual Clauses](https://docs.google.com/document/d/1reTUk6VTsTLo1ErNYn-Tdmj_ETo8QYNH6tNCaebDwpE/edit?usp=sharing) (SCCs). 
- We are registered with the Information Commissioner's Office in the United Kingdom as Hiberly Ltd., which is the legal name for our UK entity. 
- A list of sub-Processors is maintained as part of our [DPA](/dpa) - we keep this to a strict minimum.
- Our [Data Processing Register](https://docs.google.com/spreadsheets/d/1HRBhfYINn8jAgwzggVfVH0ttaCfUC18SFAWHU1cjejg/edit#gid=1554885211) is available for viewing by any interested party upon request. 

Charles Cook (VP Operations) is our assigned Data Protection Officer and is responsible for overseeing compliance. Data subjects can email privacy@posthog.com to exercise their privacy rights or make a privacy complaint. Customers can delete their account, organizations, projects, persons, and events themselves. See [data deletion](/docs/privacy/data-storage#data-deletion). We do not respond to support, security questionnaire, or procurement requests sent to this address. For our security and compliance documentation, visit [trust.posthog.com](https://trust.posthog.com). To get a DPA, [generate one here](/dpa). 

## CCPA

Under the California Consumer Privacy Act (CCPA), PostHog as a Service Provider to PostHog Cloud customers only. This is similar to the Processor definition under GDPR. We include a CCPA Addendum in our [Privacy Policy](/privacy). 

We give all PostHog customers the tools to easily comply with their end users' requests under CCPA, including deletion of their data. We provide separate guidance for our customers on how to use PostHog in a CCPA-compliant way in our [Docs](/docs/privacy/ccpa-compliance). 

We receive data collected by our customers from end-users and allow them to understand usage metrics of their products. We don't access customer end-user data unless instructed by a customer, and customer data is never sold to third parties. We do not have access to data collected by our customers who are using a self-hosted version of PostHog from end-users at all, unless they give us access to their instance. 

## Pen tests

We conduct these annually, most recently in May 2026 - you can find the report in [our Trust Center](https://trust.posthog.com/?itemUid=2aafaddd-5329-45e2-a37e-cf6979191ad4&source=search).

## Responsible disclosure

Security vulnerabilities and other security related findings can be reported via our [vulnerability disclosure program](https://bugcrowd.com/engagements/posthog-vdp-pro) or by emailing security-reports@posthog.com. Valid findings will be rewarded with PostHog swag.

For information about current and past security advisories and CVEs, see our [advisories & CVEs page](/handbook/company/security-advisories).

## Fixing vulnerabilities in our own code

We import security findings in our own code from the AI pentesting services we use, currently Veria Labs and Parameter. Findings are triaged automatically, and true positives are forwarded to the product team that owns the code. They are collected in <PrivateLink url="https://security.posthog.dev">SecurityHog</PrivateLink>, and each team gets a weekly post in its Slack channel that lists the vulnerabilities found in the code it owns.

Each team fixes the findings for the code it owns. By default, the team's [support hero](/handbook/engineering/operations/support-hero#security-findings) picks these up alongside the normal support workload, but each team decides how to split the work. Critical and high severity findings must be fixed as soon as possible.

## Reporting phishing

If you receive a phishing email/text/whatsapp, it's useful to report it to the <SmallTeam slug="security">security team</SmallTeam> so that they can make other employees aware. Take a screenshot and post it in `#phishing-attempts`. You may be asked to forward the email to [security-internal@posthog.com](mailto:security-internal@posthog.com) for further inspection.

## Secure communication (aka preventing social engineering)

We follow several best practices to combat social engineering attacks. See [Communication Methods](/handbook/company/communication#communication-methods) for more information.

## Impersonating users

To provide a great customer experience, PostHog employees may occasionally need to access customer data or log in as a user (i.e. *impersonate* them). We allow this access when it's necessary to deliver our service, following these guidelines:

1. **Only impersonate when there’s a clear, demonstrable benefit for the customer.**  
   For example, to investigate an incident, resolve a support issue, or review a customer’s setup to give recommendations on how to use PostHog more successfully.

2. **Do not make any changes to a customer’s setup without explicit consent.**
   Exceptions to this are cases where we are reacting to incidents or bad configurations that are negatively impacting PostHog services in order to protect ourselves _and_ the customer.

3. **Ask for permission whenever possible.**  
   While this isn’t always feasible, such as during an active incident, it’s best practice to inform the customer before accessing their account.
   When a customer raises a support ticket, we take this as consent to be able to impersonate their account and investigate based on the contents of the ticket. Customers will not be actively asked for permission by our support engineers when they are investigating a ticket, and the customer should inform us in the ticket if they explicitly do not wish for our support engineers to access their account.

4. **Use good judgment.**  
   If you’re unsure whether impersonation is justified, or if a customer might object, either seek their consent or find another way to get the information (for example, by checking our internal PostHog instance).

### Impersonating users via MCP

The same rules apply when you connect the PostHog MCP server while logged in as a customer. Treat the OAuth connection and every MCP tool call as actions taken while impersonating them. Use read-only mode unless the customer has explicitly agreed to changes, only authorize the organization and project you need, and log out when you're finished. See [handling customer issues](/handbook/customer-success/handling-customer-issues#using-the-mcp-server-while-impersonating) for the steps.
