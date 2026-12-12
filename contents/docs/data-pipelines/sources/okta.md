---
title: Linking Okta as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Okta
---

The Okta connector can link users, groups, applications, logs (audit events), group rules, user types, group membership, application assignments, MFA factors, policies, devices, admin roles, identity providers, authenticators, authorization servers, OAuth 2.0 grants, and network zones to PostHog.

To link Okta:

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.

2. Click **+ New source** and then click **Link** next to Okta.

3. Enter your **Okta domain** (e.g., `your-org.okta.com`).

4. Next, you need an API token from Okta. In the Okta Admin Console, go to **Security** > **API** > **Tokens** and click **Create token**. Give it a descriptive name and copy the token value.

   The token's user should have read access to the resources you want to sync. The following scopes are recommended:
   - `okta.users.read`
   - `okta.groups.read`
   - `okta.apps.read`
   - `okta.logs.read`
   - `okta.policies.read`
   - `okta.devices.read`
   - `okta.roles.read`
   - `okta.idps.read`
   - `okta.authenticators.read`
   - `okta.authorizationServers.read`
   - `okta.appGrants.read`
   - `okta.networkZones.read`

5. Back in PostHog, paste the token in the **API token** field and click **Next**.

6. Set up the schemas you want to sync and modify the method and frequency as needed. Once done, click **Import**.

Once the syncs are complete, you can start using Okta data in PostHog.

## Schemas

The following schemas are available. `users` and `groups` sync incrementally on `lastUpdated`, and `logs` syncs incrementally on `published`. All other schemas use full refresh.

| Schema                          | Sync mode             | Description                                                                                          |
| ------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------- |
| `users`                         | Incremental or append | Okta user accounts                                                                                   |
| `groups`                        | Incremental or append | Okta groups                                                                                          |
| `applications`                  | Full refresh          | Okta applications and SSO integrations                                                               |
| `logs`                          | Incremental or append | Okta System Log audit events. Only syncs the last 90 days on initial sync.                           |
| `group_rules`                   | Full refresh          | Group membership rules                                                                               |
| `user_types`                    | Full refresh          | Custom user type definitions                                                                         |
| `group_members`                 | Full refresh          | Users belonging to each group                                                                        |
| `application_users`             | Full refresh          | Users assigned to each application                                                                   |
| `application_groups`            | Full refresh          | Groups assigned to each application                                                                  |
| `user_factors`                  | Full refresh          | MFA factors enrolled by each user                                                                    |
| `policies`                      | Full refresh          | Okta policies of all types, such as sign-on, password, and MFA enrollment                            |
| `policy_rules`                  | Full refresh          | Rules inside each policy                                                                             |
| `devices`                       | Full refresh          | Devices registered with Okta. Requires Okta Identity Engine.                                         |
| `device_users`                  | Full refresh          | Users linked to each device. Requires Okta Identity Engine.                                          |
| `custom_roles`                  | Full refresh          | Custom admin roles                                                                                   |
| `user_role_assignments`         | Full refresh          | Admin roles assigned to each user                                                                    |
| `group_role_assignments`        | Full refresh          | Admin roles assigned to each group                                                                   |
| `identity_providers`            | Full refresh          | External identity providers. Client credentials are not synced.                                      |
| `identity_provider_users`       | Full refresh          | Users linked to each identity provider                                                               |
| `authenticators`                | Full refresh          | Authenticators that users can enroll. Requires Okta Identity Engine. Duo secret keys are not synced. |
| `authenticator_methods`         | Full refresh          | Verification methods of each authenticator. Requires Okta Identity Engine.                           |
| `authorization_servers`         | Full refresh          | Custom authorization servers. Requires API Access Management.                                        |
| `authorization_server_scopes`   | Full refresh          | OAuth 2.0 scopes of each authorization server. Requires API Access Management.                       |
| `authorization_server_claims`   | Full refresh          | Token claims of each authorization server. Requires API Access Management.                           |
| `authorization_server_policies` | Full refresh          | Access policies of each authorization server. Requires API Access Management.                        |
| `user_grants`                   | Full refresh          | OAuth 2.0 scope grants that each user gave to an app                                                 |
| `application_grants`            | Full refresh          | OAuth 2.0 scope grants of each application                                                           |
| `network_zones`                 | Full refresh          | IP and dynamic network zones                                                                         |

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
