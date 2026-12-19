import React, { useEffect, useRef, useState } from 'react'
import { IconCheckCircle, IconPencil, IconRefresh, IconWarning, IconX } from '@posthog/icons'
import Link from 'components/Link'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { Checkbox, CheckboxGroup } from 'components/UI/Checkbox'
import { CodeBlock } from 'components/UI/CodeBlock'
import { Field } from 'components/UI/Field'
import { Snippet } from 'components/UI/Snippet'
import { Spinner } from 'components/UI/Spinner'
import { useSyncExternalStore } from 'components/UI/utils'

// Interactive helpers for the GitHub Apps handbook page
// (contents/handbook/engineering/security/github-apps.mdx) and the pages that link to it. See README.md.

const ORG = 'PostHog'
const STORAGE_KEY = 'github-app-setup'
const TAG_PATTERN = '[0-9]*.[0-9]*.[0-9]*'
const TOKEN_ACTION = 'actions/create-github-app-token@acaece7d8da19e4b5d04e168913c70a76932682e # v3.5.0'
// How long the reader must stop typing before the page changes and calls GitHub.
const TYPING_DELAY_MS = 600

export const TRIGGER_EVENTS = ['push', 'workflow_dispatch', 'schedule', 'release', 'workflow_run'] as const

type Settings = {
    preset: string
    repo: string
    role: string
    descriptionTemplate: string
    permissions: Record<string, 'read' | 'write'>
    environment: string
    approverTeams: string[]
    workflow: string
    events: string[]
    clientId: string
}

// Values for a kind of app that a page can link to with `?preset=<name>`.
export const PRESETS: Record<string, Partial<Settings> & { label: string }> = {
    'sdk-releaser': {
        label: 'an SDK release app',
        role: 'Releaser',
        descriptionTemplate: 'Used to release new versions of {repo}.',
        permissions: { contents: 'write' },
        environment: 'Release',
        approverTeams: ['client-libraries-approvers', 'team-client-libraries'],
        workflow: 'release.yml',
        events: ['push'],
    },
}

const DEFAULT_SETTINGS: Settings = {
    preset: '',
    repo: '',
    role: '',
    descriptionTemplate: '',
    permissions: {},
    environment: 'Release',
    approverTeams: [],
    workflow: '',
    events: ['push'],
    clientId: '',
}

type RepoInfo = { id: number; ownerId: number; homepage: string; defaultBranch: string }

type EnvironmentInfo = {
    nodeId: string
    canAdminsBypass: boolean
    reviewers: string[]
    preventSelfReview: boolean
    customBranchPolicies: boolean
    branchPolicies: { name: string; type: string }[]
}

type Lookup =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'done'; repo: RepoInfo; environment: EnvironmentInfo | null }

type State = Settings & { lookup: Lookup }

let state: State = { ...DEFAULT_SETTINGS, lookup: { status: 'idle' } }
const listeners = new Set<() => void>()

function setState(patch: Partial<State>): void {
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener())
    if (Object.keys(patch).some((key) => key !== 'lookup')) {
        try {
            const settings: Partial<State> = { ...state }
            delete settings.lookup
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
        } catch {
            // Local storage is not available, such as in a private window. The page still works.
        }
    }
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

const serverState = state
function useAppState(): State {
    return useSyncExternalStore(
        subscribe,
        () => state,
        () => serverState
    )
}

// Accepts "posthog-go", "PostHog/posthog-go", or a GitHub URL of the repository.
export function normalizeRepo(input: string): string {
    const trimmed = input
        .trim()
        .replace(/\.git$/, '')
        .replace(/\/+$/, '')
    const match = trimmed.match(/^(?:https?:\/\/github\.com\/)?(?:([^/\s]+)\/)?([A-Za-z0-9._-]+)$/)
    if (!match) return ''
    if (match[1] && match[1].toLowerCase() !== ORG.toLowerCase()) return ''
    return match[2]
}

// "posthog-go" -> "GO", "posthog-react-native" -> "REACT_NATIVE", "brand" -> "BRAND"
export function repoKey(repo: string): string {
    return toConstant(repo.replace(/^posthog-/i, ''))
}

function toConstant(text: string): string {
    return text
        .replace(/[^A-Za-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .toUpperCase()
}

// GitHub makes the app slug from the app name, such as "Releaser (posthog-go)" -> "releaser-posthog-go".
function appSlug(appName: string): string {
    return appName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

// The parts of the GitHub REST API responses that this component reads.
type GitHubResponse = {
    id?: number
    node_id?: string
    owner?: { id: number }
    homepage?: string | null
    default_branch?: string
    can_admins_bypass?: boolean
    deployment_branch_policy?: { custom_branch_policies: boolean } | null
    protection_rules?: {
        type: string
        prevent_self_review?: boolean
        reviewers?: { type: string; reviewer: { slug?: string; login?: string } }[]
    }[]
    branch_policies?: { name: string; type: string }[]
}

async function getJSON(path: string): Promise<{ status: number; body: GitHubResponse; resetAt?: Date }> {
    const response = await fetch(`https://api.github.com${path}`, {
        headers: { Accept: 'application/vnd.github+json' },
    })
    const body: GitHubResponse = await response.json().catch(() => ({}))
    const remaining = response.headers.get('x-ratelimit-remaining')
    const reset = response.headers.get('x-ratelimit-reset')
    if ((response.status === 403 || response.status === 429) && remaining === '0') {
        return { status: 429, body, resetAt: reset ? new Date(Number(reset) * 1000) : undefined }
    }
    return { status: response.status, body }
}

function rateLimitMessage(resetAt?: Date): string {
    const time = resetAt ? ` Try again after ${resetAt.toLocaleTimeString([], { timeStyle: 'short' })}.` : ''
    return `GitHub allows 60 lookups an hour from one IP address without a login, and this limit is used up.${time}`
}

// Finished lookups, so that typing a repository again doesn't call GitHub again. "Check again" skips it.
const lookupCache = new Map<string, Lookup>()

async function lookUp({ force = false }: { force?: boolean } = {}): Promise<void> {
    const { repo, environment: environmentName } = state
    if (!repo) return setState({ lookup: { status: 'idle' } })
    const key = `${repo}#${environmentName}`

    // Ignore the result if the reader changed the repository or the environment while the lookup ran.
    const update = (lookup: Lookup): void => {
        if (lookup.status === 'done') lookupCache.set(key, lookup)
        if (`${state.repo}#${state.environment}` === key) setState({ lookup })
    }
    const cached = lookupCache.get(key)
    if (cached && !force) return update(cached)
    if (!force || state.lookup.status !== 'done') update({ status: 'loading' })

    try {
        const repoResponse = await getJSON(`/repos/${ORG}/${repo}`)
        if (repoResponse.status === 429) {
            return update({ status: 'error', message: rateLimitMessage(repoResponse.resetAt) })
        }
        if (repoResponse.status === 404) {
            return update({
                status: 'error',
                message: `GitHub can't find a public repository named ${ORG}/${repo}. Check the name.`,
            })
        }
        if (repoResponse.status !== 200) throw new Error(`GitHub returned HTTP ${repoResponse.status}`)

        const repoInfo: RepoInfo = {
            id: repoResponse.body.id ?? 0,
            ownerId: repoResponse.body.owner?.id ?? 0,
            homepage: repoResponse.body.homepage || '',
            defaultBranch: repoResponse.body.default_branch || 'main',
        }

        let environment: EnvironmentInfo | null = null
        if (environmentName) {
            const path = `/repos/${ORG}/${repo}/environments/${encodeURIComponent(environmentName)}`
            const environmentResponse = await getJSON(path)
            if (environmentResponse.status === 429) {
                return update({ status: 'error', message: rateLimitMessage(environmentResponse.resetAt) })
            }
            if (environmentResponse.status === 200) {
                const body = environmentResponse.body
                const reviewers = (body.protection_rules || []).find((rule) => rule.type === 'required_reviewers')
                let branchPolicies: EnvironmentInfo['branchPolicies'] = []
                if (body.deployment_branch_policy?.custom_branch_policies) {
                    const policiesResponse = await getJSON(`${path}/deployment-branch-policies`)
                    branchPolicies = (policiesResponse.body?.branch_policies || []).map((policy) => ({
                        name: policy.name,
                        type: policy.type,
                    }))
                }
                environment = {
                    nodeId: body.node_id || '',
                    canAdminsBypass: !!body.can_admins_bypass,
                    reviewers: (reviewers?.reviewers || []).map((reviewer) =>
                        reviewer.type === 'Team' ? reviewer.reviewer.slug || '' : `@${reviewer.reviewer.login}`
                    ),
                    preventSelfReview: !!reviewers?.prevent_self_review,
                    customBranchPolicies: !!body.deployment_branch_policy?.custom_branch_policies,
                    branchPolicies,
                }
            } else if (environmentResponse.status !== 404) {
                throw new Error(`GitHub returned HTTP ${environmentResponse.status}`)
            }
        }

        update({ status: 'done', repo: repoInfo, environment })
    } catch (error) {
        update({ status: 'error', message: `The GitHub lookup failed: ${(error as Error).message}` })
    }
}

// Reads the settings from the URL (`?preset=` and `?repo=`) or from the last visit. A preset in the URL
// replaces the saved settings, so that a link from another page always shows the values it links to.
// It runs again when the reader opens a page with a different query, such as a link with `?preset=`.
let restoredSearch: string | null = null
function restoreState(): void {
    if (restoredSearch === window.location.search) return
    restoredSearch = window.location.search
    let saved: Partial<Settings> = {}
    try {
        saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')
    } catch {
        saved = {}
    }
    const params = new URLSearchParams(window.location.search)
    const presetName = params.get('preset') || ''
    const preset = PRESETS[presetName]
    const repo = normalizeRepo(params.get('repo') || '') || saved.repo || ''
    setState(
        preset
            ? { ...presetSettings(presetName), repo, clientId: saved.clientId || '' }
            : { ...DEFAULT_SETTINGS, ...saved, repo }
    )
    void lookUp()
}

// All the settings of a preset, or the default settings for an unknown name. Keeps the repository.
function presetSettings(name: string): Settings {
    const preset: Partial<Settings> & { label?: string } = { ...PRESETS[name] }
    delete preset.label
    return {
        ...DEFAULT_SETTINGS,
        ...preset,
        preset: PRESETS[name] ? name : '',
        repo: state.repo,
        clientId: state.clientId,
    }
}

type Values = Record<string, string>

function useValues(): { values: Values; state: State } {
    const current = useAppState()
    const repo = current.repo
    const repoName = repo || '<repo>'
    const role = current.role.trim()
    const roleName = role || '<Role>'
    const appName = `${roleName} (${repoName})`
    const lookup = current.lookup
    const homepage = lookup.status === 'done' ? lookup.repo.homepage : ''
    const branch = lookup.status === 'done' ? lookup.repo.defaultBranch : 'main'
    const nodeId = lookup.status === 'done' && lookup.environment ? lookup.environment.nodeId : ''
    const description = current.descriptionTemplate
        ? current.descriptionTemplate.replace('{repo}', `${ORG}/${repoName}`)
        : ''

    const createAppParams = new URLSearchParams({
        ...(repo && role ? { name: appName } : {}),
        ...(repo && description ? { description } : {}),
        ...(homepage ? { url: homepage } : {}),
        public: 'false',
        webhook_active: 'false',
        ...current.permissions,
    })

    const repoUrl = `https://github.com/${ORG}/${repoName}`
    const appsUrl = `https://github.com/organizations/${ORG}/settings/apps`
    const appUrl = repo && role ? `${appsUrl}/${appSlug(appName)}` : appsUrl
    const workflow = current.workflow.trim()
    // Such as GH_APP_POSTHOG_GO_RELEASER, the start of the names of the variables and secrets of the app.
    const secretPrefix = `GH_APP_POSTHOG_${repo ? repoKey(repo) : '<REPO>'}_${role ? toConstant(role) : '<ROLE>'}`

    const values: Values = {
        repo: repoName,
        fullRepo: `${ORG}/${repoName}`,
        role: roleName,
        appName,
        appDescription: description || '<what the app does>',
        permissions:
            Object.entries(current.permissions)
                .map(([name, level]) => `${name}: ${level === 'write' ? 'Read and write' : 'Read-only'}`)
                .join(', ') || '<only what the workflow needs>',
        clientIdVariable: `${secretPrefix}_CLIENT_ID`,
        clientId: current.clientId.trim() || '<client ID from step 1>',
        environment: current.environment.trim() || '<none>',
        approverTeams: current.approverTeams.join(', ') || '<teams that approve each run>',
        branch,
        workflowFile: `.github/workflows/${workflow || '<workflow>.yml'}`,
        events: current.events.join(', ') || '<trigger events>',
        policyName: `${ORG}/${repoName} - ${workflow || '<workflow>.yml'}`,
        environmentNodeId: nodeId || '<environment ID>',
        appIdSecret: `${secretPrefix}_APP_ID`,
        privateKeySecret: `${secretPrefix}_PRIVATE_KEY`,
        createAppUrl: `${appsUrl}/new?${createAppParams.toString()}`,
        appUrl,
        appInstallUrl: repo && role ? `${appUrl}/installations` : appsUrl,
        appsUrl,
        repoUrl,
        accessUrl: `${repoUrl}/settings/access`,
        generalSettingsUrl: `${repoUrl}/settings`,
        rulesetsUrl: `${repoUrl}/settings/rules`,
        branchesUrl: `${repoUrl}/settings/branches`,
        environmentsUrl: `${repoUrl}/settings/environments`,
        orgVariableUrl: `https://github.com/organizations/${ORG}/settings/variables/actions/new?${new URLSearchParams({
            name: `${secretPrefix}_CLIENT_ID`,
        }).toString()}`,
        secretsUrl: `${repoUrl}/settings/secrets/actions`,
        privateKeySearchUrl: `https://github.com/search?${new URLSearchParams({
            q: `repo:${ORG}/${repoName} path:.github/workflows PRIVATE_KEY`,
            type: 'code',
        }).toString()}`,
    }
    return { values, state: current }
}

function StatusLine({ ok, children }: { ok: boolean; children: React.ReactNode }): JSX.Element {
    const Icon = ok ? IconCheckCircle : IconWarning
    return (
        <p className="m-0 flex items-start gap-1.5 text-sm">
            <Icon className={`size-4 shrink-0 mt-0.5 ${ok ? 'text-green' : 'text-red'}`} />
            <span>{children}</span>
        </p>
    )
}

// A box around the fields that the reader fills in, so that they stand out from the text of the steps.
function InputCard({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
    return (
        <Card.Root className="not-prose my-5 max-w-2xl border-l-4 border-l-orange @container" padding="sm">
            <p className="m-0 mb-3 flex items-center gap-1.5 text-15 font-semibold">
                <IconPencil className="size-4 shrink-0 text-orange" />
                {title}
            </p>
            <div className="flex flex-col gap-3">{children}</div>
        </Card.Root>
    )
}

// A text field that saves its value after the reader stops typing.
function DebouncedField({
    label,
    description,
    placeholder,
    value,
    onCommit,
}: {
    label: string
    description?: React.ReactNode
    placeholder: string
    value: string
    onCommit: (value: string) => void
}): JSX.Element {
    const [input, setInput] = useState(value)
    const ref = useRef<HTMLInputElement>(null)

    // Show a value that another field on the page set, but don't change the text while the reader types.
    useEffect(() => {
        if (document.activeElement !== ref.current) setInput(value)
    }, [value])

    useEffect(() => {
        if (input === value) return
        const timeout = setTimeout(() => onCommit(input), TYPING_DELAY_MS)
        return () => clearTimeout(timeout)
    }, [input])

    return (
        <Field.Root className="flex min-w-0 flex-col gap-1">
            <Field.Label>{label}</Field.Label>
            <Field.Control
                ref={ref}
                placeholder={placeholder}
                value={input}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => setInput(event.target.value)}
                autoComplete="off"
                spellCheck={false}
            />
            {description && <Field.Description>{description}</Field.Description>}
        </Field.Root>
    )
}

/** The repository and the role of the app. Put it before the first step. */
export function AppDetailsInput(): JSX.Element {
    const current = useAppState()
    useEffect(restoreState, [])
    const preset = PRESETS[current.preset]

    return (
        <InputCard title="Fill in your app's details">
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                <DebouncedField
                    label="Repository"
                    description="The repository where the workflow runs."
                    placeholder="e.g. posthog-go"
                    value={current.repo}
                    onCommit={(input) => {
                        const repo = normalizeRepo(input)
                        if (!input.trim()) return setState({ repo: '', lookup: { status: 'idle' } })
                        if (!repo) {
                            return setState({
                                repo: '',
                                lookup: {
                                    status: 'error',
                                    message: `Enter the name of a repository in the ${ORG} organization, such as posthog-go.`,
                                },
                            })
                        }
                        setState({ repo })
                        void lookUp()
                    }}
                />
                <DebouncedField
                    label="Role of the app"
                    description="What the app does. It names the app and its variable."
                    placeholder="e.g. Releaser"
                    value={current.role}
                    onCommit={(role) => setState({ role: role.trim() })}
                />
            </div>
            <RepoStatus />
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-secondary">
                <span className="flex items-center gap-1.5">
                    <Snippet.Inline color="blue">Releaser</Snippet.Inline>
                    Ready to copy
                </span>
                <span className="flex items-center gap-1.5">
                    <Snippet.Inline color="gray">{'<repo>'}</Snippet.Inline>
                    Needs a field on this page
                </span>
            </div>
            {preset && (
                <p className="m-0 flex flex-wrap items-center gap-x-2 text-sm text-secondary">
                    The fields have the values for {preset.label}.
                    <button
                        type="button"
                        className="font-semibold text-primary underline"
                        onClick={() => {
                            setState(presetSettings(''))
                            void lookUp()
                        }}
                    >
                        Start from empty values
                    </button>
                </p>
            )}
        </InputCard>
    )
}

function RepoStatus(): JSX.Element | null {
    const current = useAppState()
    const lookup = current.lookup
    if (lookup.status === 'loading') {
        return (
            <p className="m-0 flex items-center gap-1.5 text-sm text-secondary">
                <Spinner size="sm" />
                Looking up {ORG}/{current.repo}…
            </p>
        )
    }
    if (lookup.status === 'error') return <StatusLine ok={false}>{lookup.message}</StatusLine>
    if (lookup.status === 'done') {
        return (
            <StatusLine ok>
                Found {ORG}/{current.repo}. The steps below now use its names, links, and IDs.
            </StatusLine>
        )
    }
    return null
}

/** The client ID field. Put it where the reader copies the client ID of the app. */
export function AppClientIdInput(): JSX.Element {
    const current = useAppState()
    useEffect(restoreState, [])
    const clientId = current.clientId.trim()
    const looksRight = /^Iv[0-9A-Za-z.]+$/.test(clientId)

    return (
        <InputCard title="Paste the Client ID of your app">
            <DebouncedField
                label="Client ID"
                description="On the General page of the app. It starts with Iv."
                placeholder="e.g. Iv23liAbCdEf123456"
                value={current.clientId}
                onCommit={(value) => setState({ clientId: value.trim() })}
            />
            {clientId !== '' &&
                (looksRight ? (
                    <StatusLine ok>The steps below now use this client ID.</StatusLine>
                ) : (
                    <StatusLine ok={false}>
                        {/^[0-9]+$/.test(clientId)
                            ? 'This is the App ID. Copy the Client ID, which is on the same page and starts with Iv.'
                            : 'A client ID starts with Iv, such as Iv23liAbCdEf123456.'}
                    </StatusLine>
                ))}
        </InputCard>
    )
}

/** The environment field. Empty means that the workflow runs without an environment. */
export function AppEnvironmentInput(): JSX.Element {
    const current = useAppState()
    useEffect(restoreState, [])
    return (
        <InputCard title="Name the environment">
            <DebouncedField
                label="Environment"
                description="Leave it empty only if the workflow must run with no approval."
                placeholder="e.g. Release"
                value={current.environment}
                onCommit={(environment) => {
                    setState({ environment: environment.trim() })
                    void lookUp()
                }}
            />
            {!current.environment.trim() && (
                <StatusLine ok={false}>
                    Without an environment, any run of the workflow on the branch gets a token, with no approval.
                </StatusLine>
            )}
        </InputCard>
    )
}

/** The workflow file and its trigger events. */
export function AppWorkflowInput(): JSX.Element {
    const current = useAppState()
    useEffect(restoreState, [])
    return (
        <InputCard title="Pick the workflow that gets the token">
            <DebouncedField
                label="Workflow file"
                description="The file name in .github/workflows."
                placeholder="e.g. release.yml"
                value={current.workflow}
                onCommit={(workflow) => setState({ workflow: workflow.trim().replace(/^\.github\/workflows\//, '') })}
            />
            <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">Trigger events</span>
                <span className="text-13 text-secondary">Select the events in the on: section of the workflow.</span>
                <CheckboxGroup
                    aria-label="Trigger events"
                    value={current.events}
                    onValueChange={(events: string[]) => setState({ events })}
                >
                    {TRIGGER_EVENTS.map((event) => (
                        <label key={event} className="flex items-center gap-2 text-sm font-code">
                            <Checkbox.Root value={event}>
                                <Checkbox.Indicator />
                            </Checkbox.Root>
                            {event}
                        </label>
                    ))}
                </CheckboxGroup>
            </div>
        </InputCard>
    )
}

/** An inline value, such as the variable name. The reader can click it to copy it. */
export function AppValue({ name }: { name: string }): JSX.Element {
    const { values } = useValues()
    const value = values[name] ?? name
    // A placeholder, such as <repo>, is gray. A value for the reader's app is blue.
    return (
        <Snippet.Inline copyOnClick color={value.includes('<') ? 'gray' : 'blue'}>
            {value}
        </Snippet.Inline>
    )
}

/** A link to a page for the reader's app, such as `to="environmentsUrl"`. */
export function AppLink({ to, hash, children }: { to: string; hash?: string; children: React.ReactNode }): JSX.Element {
    const { values } = useValues()
    const url = `${values[to]}${hash ? `#${hash}` : ''}`
    return url.startsWith('/') ? (
        <Link to={url}>{children}</Link>
    ) : (
        <Link to={url} external>
            {children}
        </Link>
    )
}

/** The workflow job that gets a token for the app. */
export function AppWorkflowSnippet(): JSX.Element {
    const { values, state: current } = useValues()
    const job = current.role ? appSlug(current.role) : 'job'
    const environment = current.environment.trim()
    const code = `jobs:
  ${job}:
    runs-on: ubuntu-latest${environment ? `\n    environment: ${environment}` : ''}
    permissions:
      contents: read
      id-token: write # to get a token for the app with OIDC
    steps:
      - name: Get GitHub App token
        id: app-token
        uses: ${TOKEN_ACTION}
        with:
          client-id: \${{ vars.${values.clientIdVariable} }}`
    return (
        <div className="not-prose my-3">
            <CodeBlock snippets={[{ id: 'workflow', language: 'yaml', fileName: values.workflowFile, code }]} />
        </div>
    )
}

/** The values for the workload federation policy form, in the order of the form. */
export function AppPolicyValues(): JSX.Element {
    const { values, state: current } = useValues()
    const hasEnvironment = !!current.environment.trim()
    const missingEnvironment = hasEnvironment && current.lookup.status === 'done' && !current.lookup.environment
    const rows: [string, string][] = [
        ['Name', values.policyName],
        ['Issuer', 'https://token.actions.githubusercontent.com'],
        ['Repository', values.repo],
        ['Workflow file', values.workflowFile],
        ['Branch', values.branch],
        ['Trigger events', values.events],
        ['Audience', 'https://github.com/login/oauth'],
        ...(hasEnvironment ? [['Claim: environment_node_id', values.environmentNodeId] as [string, string]] : []),
    ]
    return (
        <Card.Root className="not-prose my-4 @container" padding="sm">
            <dl className="m-0 grid grid-cols-1 @md:grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {rows.map(([label, value]) => (
                    <React.Fragment key={label}>
                        <dt className="font-semibold">{label}</dt>
                        <dd className="m-0 mb-1.5 @md:mb-0">
                            <Snippet.Inline copyOnClick color={value.includes('<') ? 'gray' : 'blue'}>
                                {value}
                            </Snippet.Inline>
                        </dd>
                    </React.Fragment>
                ))}
            </dl>
            {missingEnvironment && (
                <div className="mt-3">
                    <StatusLine ok={false}>
                        The environment ID appears here after you create the {current.environment} environment in step 3
                        and click Check again there.
                    </StatusLine>
                </div>
            )}
        </Card.Root>
    )
}

/** Live checks of the environment settings. */
export function AppEnvironmentCheck(): JSX.Element | null {
    const { state: current } = useValues()
    const [checking, setChecking] = useState(false)
    const lookup = current.lookup
    const environmentName = current.environment.trim()
    if (!current.repo || !environmentName || lookup.status !== 'done') return null

    const recheck = (
        <Button
            size="sm"
            appearance="outline"
            variant="secondary"
            loading={checking}
            onClick={async () => {
                setChecking(true)
                await lookUp({ force: true })
                setChecking(false)
            }}
            icon={<IconRefresh />}
        >
            Check again
        </Button>
    )
    const title = `Check the ${environmentName} environment`

    const environment = lookup.environment
    if (!environment) {
        return (
            <Card.Root className="not-prose my-4" padding="sm">
                <Card.TitleBar actions={recheck}>{title}</Card.TitleBar>
                <StatusLine ok={false}>
                    {ORG}/{current.repo} has no {environmentName} environment yet. Create it with the steps above, then
                    click Check again.
                </StatusLine>
            </Card.Root>
        )
    }

    const expectedTeams = current.approverTeams
    const extraReviewers = expectedTeams.length
        ? environment.reviewers.filter((reviewer) => !expectedTeams.includes(reviewer))
        : []
    const reviewersOk = expectedTeams.length
        ? expectedTeams.every((team) => environment.reviewers.includes(team)) && extraReviewers.length === 0
        : environment.reviewers.length > 0
    const branch = lookup.repo.defaultBranch
    const branchOk =
        environment.customBranchPolicies &&
        environment.branchPolicies.some((policy) => policy.name === branch && policy.type === 'branch') &&
        environment.branchPolicies.every(
            (policy) => (policy.name === branch && policy.type === 'branch') || policy.name === TAG_PATTERN
        )
    const branchNames = environment.branchPolicies.map((policy) => policy.name).join(', ') || 'none'
    const expectedReviewers = expectedTeams.length ? `only ${expectedTeams.join(' and ')}` : 'at least one team'

    // Each check says what is wrong when it fails, so the reader knows what to change.
    const checks: [boolean, string][] = [
        [
            reviewersOk,
            reviewersOk
                ? `Required reviewers: ${environment.reviewers.join(', ')}`
                : `Required reviewers: set ${expectedReviewers} (now: ${environment.reviewers.join(', ') || 'none'})`,
        ],
        [
            environment.preventSelfReview,
            environment.preventSelfReview ? 'Prevent self-review is on' : 'Prevent self-review is off. Turn it on',
        ],
        [
            !environment.canAdminsBypass,
            environment.canAdminsBypass
                ? 'Allow administrators to bypass is on. Turn it off'
                : 'Allow administrators to bypass is off',
        ],
        [
            branchOk,
            branchOk
                ? `Deployment branches and tags: ${branchNames}`
                : environment.customBranchPolicies
                ? `Deployment branches and tags: ${branchNames}. Allow only ${branch}, and a version tag pattern if the workflow publishes from tags`
                : `Deployment branches and tags: select Selected branches and tags, and add only ${branch}`,
        ],
    ]

    return (
        <Card.Root className="not-prose my-4" padding="sm">
            <Card.TitleBar actions={recheck}>{title}</Card.TitleBar>
            <div className="flex flex-col gap-1">
                {checks.map(([ok, label]) => (
                    <p key={label} className="m-0 flex items-start gap-1.5 text-sm">
                        {ok ? (
                            <IconCheckCircle className="size-4 shrink-0 mt-0.5 text-green" />
                        ) : (
                            <IconX className="size-4 shrink-0 mt-0.5 text-red" />
                        )}
                        <span>{label}</span>
                    </p>
                ))}
            </div>
        </Card.Root>
    )
}
