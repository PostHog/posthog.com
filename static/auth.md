# PostHog

PostHog is an open-source platform with Product Analytics, Session Replay, Feature Flags, Experiments, Surveys, and Data Warehouse.

PostHog runs in two cloud regions. Each region is its own authorization server, so use the endpoints of the region the user's data lives in:

| | US | EU |
|---|---|---|
| Authorization server metadata | `https://us.posthog.com/.well-known/oauth-authorization-server` | `https://eu.posthog.com/.well-known/oauth-authorization-server` |
| Protected resource metadata | `https://us.posthog.com/.well-known/oauth-protected-resource` | `https://eu.posthog.com/.well-known/oauth-protected-resource` |
| Token endpoint | `https://us.posthog.com/oauth/token/` | `https://eu.posthog.com/oauth/token/` |
| Authorization endpoint | `https://us.posthog.com/oauth/authorize/` | `https://eu.posthog.com/oauth/authorize/` |

The metadata documents are the source of truth for endpoints and supported flows. If you reached this file from an authorization server's `agent_auth.skill`, use the endpoints that server's metadata lists.

## Third-party integrations

Use the OAuth 2.0 authorization code flow by default, even if the user doesn't have a PostHog account. Redirect the user to PostHog to sign up or log in and approve access to your app. Omit `com.posthog.provisioning` from your client metadata for this flow. See https://posthog.com/docs/api/oauth

Use the provisioning API only if your platform must create accounts without sending new users to PostHog during setup (headless provisioning). Existing users must still approve access. See https://posthog.com/docs/integrate/provisioning

## Other ways to create an account or authenticate

- PostHog CLI – Run `npx hog@latest setup` in the app's directory. Follow the CLI's instructions to install PostHog with the skills it recommends. If the CLI returns a login link, show the user the full message with the link. They can sign up or log in and approve access in their browser. See https://posthog.com/cli
- Stripe Projects – `stripe projects add posthog/analytics` creates a PostHog account and project for a new email, or links an existing account when Stripe has verified the email (otherwise PostHog returns `requires_kyc`). It writes the credentials to `.env`, and PostHog needs no browser step. See https://docs.stripe.com/projects
- Service accounts – Use a service account for agents, CI jobs, and other integrations your organization owns. See https://posthog.com/docs/api/service-accounts
- Personal API keys – Use a personal API key for scripts that run with your permissions. See https://posthog.com/docs/api/personal-api-keys

## Agent registration with ID-JAG

Available to organizations on the Scale or Enterprise platform add-on that have XAA configured. It only works once an organization admin sets up XAA, so most clients should use one of the options above. With it configured, an agent presents an [ID-JAG](https://xaa.dev) identity assertion (`identity_assertion`) to the region's token endpoint using the JWT-bearer grant (`urn:ietf:params:oauth:grant-type:jwt-bearer`) and receives a scoped, short-lived OAuth access token bound to the user. The agent must also authenticate as a registered client, with a client secret or `private_key_jwt`, and the ID-JAG's `client_id` must name that client. See https://posthog.com/docs/settings/authentication/id-jag

- Identity endpoint: the region's token endpoint, listed as `agent_auth.identity_endpoint` in its authorization server metadata
- Assertion type: `urn:ietf:params:oauth:token-type:id-jag`

The user-claimed device flow (`service_auth`, `anonymous`) is not supported yet.

## Scopes

The protected resource metadata lists every scope a client can request in `scopes_supported`.

Identity and token scopes:

- `openid`: Sign in and read your user identifier
- `profile`: Read your basic profile
- `email`: Read your email address
- `introspection`: Check whether a token you hold is still valid

Every other scope is an `<object>:read` or `<object>:write` pair. https://posthog.com/docs/api/scopes describes what each one grants.

## Changing scopes

Access tokens carry the scope set granted when they were issued.
Scopes do not change on refresh. Refreshing a token returns the same or narrower scopes, never more.

If your app needs additional scopes, for example a newly required scope, or a request that returns `403` because the token is missing a required scope, start a new authorization at the region's authorization endpoint.
The user re-consents and the new token carries the updated scopes.
PostHog does not push new scopes to existing tokens. The client must re-authorize.

## Links

- Pricing: https://posthog.com/pricing
- Terms: https://posthog.com/terms
- Privacy: https://posthog.com/privacy
- API docs: https://posthog.com/docs/api
- Agent discovery: https://posthog.com/docs/settings/agent-discovery
- Contact: hey@posthog.com
