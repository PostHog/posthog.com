# GitHubAppSetup

Interactive helpers for the [GitHub Apps](../../../contents/handbook/engineering/security/github-apps.mdx) handbook page.

The reader fills in a repository and some settings of the app. Each field is in a card with a title bar and a pencil icon, so that the reader sees what to fill in. The page then shows the names, links, and IDs for that app in the steps, so that the reader can copy them.

## How it works

- All the components share one store in the module. The store keeps the settings in local storage, so the values stay when the reader reloads the page or comes back to it.
- A text field saves its value 600 ms after the reader stops typing. Then the page looks up the repository and its environment with the public GitHub REST API, without authentication. The API allows browser calls (CORS), and 60 calls an hour from one IP address. The page keeps finished lookups, so typing the same repository again doesn't call GitHub. **Check again** calls GitHub again.
- Private repositories return 404 without authentication, so the field says that it can't find the repository.
- A preset is a set of values for a kind of app, such as `sdk-releaser`. Add presets to `PRESETS`.
  - A link with `?preset=<name>` (and optionally `&repo=<repo>`) opens the page with the values of the preset. [SDK releases](../../../contents/handbook/engineering/sdks/releases.mdx) links to the page with `?preset=sdk-releaser`.
  - When a preset is in use, the details box shows a button to start from empty values.

## Components

```mdx
import { AppDetailsInput, AppClientIdInput, AppEnvironmentInput, AppWorkflowInput, AppValue, AppLink, AppWorkflowSnippet, AppPolicyValues, AppEnvironmentCheck } from 'components/GitHubAppSetup'
```

| Component | What it shows |
| --- | --- |
| `<AppDetailsInput />` | The repository and the role of the app, the result of the lookup, and a key to the value colors. Put it before the first step. |
| `<AppClientIdInput />` | The client ID field. It warns when the value is the App ID. |
| `<AppEnvironmentInput />` | The environment field. Empty means no environment. |
| `<AppWorkflowInput />` | The workflow file and its trigger events. |
| `<AppValue name="appName" />` | An inline value that the reader can click to copy. A placeholder, such as `<repo>`, is gray. A value for the reader's app is blue. |
| `<AppLink name="environmentsUrl" hash="section">text</AppLink>` | A link for the reader's app. |
| `<AppWorkflowSnippet />` | The workflow job that gets a token for the app. |
| `<AppPolicyValues />` | The values for the workload federation policy form. |
| `<AppEnvironmentCheck />` | Live checks of the environment settings, with a **Check again** button. |

Values (`AppValue`): `repo`, `fullRepo`, `role`, `appName`, `appDescription`, `permissions`, `clientIdVariable`, `clientId`, `environment`, `approverTeams`, `branch`, `workflowFile`, `events`, `policyName`, `environmentNodeId`, `appIdSecret`, `privateKeySecret`.

Links (`AppLink`): `createAppUrl`, `appUrl`, `appInstallUrl`, `appsUrl`, `repoUrl`, `accessUrl`, `generalSettingsUrl`, `rulesetsUrl`, `branchesUrl`, `environmentsUrl`, `orgVariableUrl`, `secretsUrl`, `privateKeySearchUrl`.

## Things to know

- The workload federation policy needs the node ID of the environment (`environment_node_id`), not its name. GitHub doesn't accept the `environment` claim together with the `ref` claim that the **Branch** field sets. The public environments API returns the node ID.
- GitHub makes the app slug from the app name, such as `Releaser (posthog-go)` → `releaser-posthog-go`. The links to the app use this slug. If the name is taken, the slug is different and the links show a 404 error.
- The link to create the app uses the [GitHub App manifest URL parameters](https://docs.github.com/en/apps/sharing-github-apps/registering-a-github-app-using-url-parameters).
