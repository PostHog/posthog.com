import React, { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { useApp } from '../../context/App'
import { useWindow } from '../../context/Window'
import SEO from 'components/seo'
import Link from 'components/Link'
import ReaderView from 'components/ReaderView'
import { Button } from 'components/UI/Button'
import { Snippet } from 'components/UI/Snippet'
import { CodeBlock } from 'components/UI/CodeBlock'
import { AgentLink, AgentView } from 'components/AgentBrief'
import { buildCliBrief } from './agentBrief'
import InstallCTA from './InstallCTA'
import SetupLadder from './SetupLadder'
import Pager from './Pager'

const MD_PATH = '/cli.md'

// Man page text styles. `arg` underlines an argument, as a terminal man page does.
const Cmd = ({ children }: { children: React.ReactNode }) => <span className="font-bold text-primary">{children}</span>
const Arg = ({ children }: { children: React.ReactNode }) => (
    <span className="underline decoration-1 underline-offset-[3px]">{children}</span>
)
const Code = ({ children }: { children: React.ReactNode }) => (
    <code className="whitespace-nowrap border-0 bg-transparent p-0 font-code text-[1em] text-primary">{children}</code>
)
const Lnk = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link to={to} state={{ newWindow: true }} className="text-primary underline underline-offset-[3px]">
        {children}
    </Link>
)

const INDENT = 'pl-[3ch] @xl/reader-content:pl-[5ch]'
const SECTION_HEADING = 'm-0 text-15 font-bold uppercase text-primary'
const GROUP_HEADING = 'm-0 text-15 font-bold text-primary'

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }): JSX.Element {
    return (
        <section id={id} data-section={title} className="scroll-mt-14">
            <h2 className={SECTION_HEADING}>{title}</h2>
            <div className={INDENT}>{children}</div>
        </section>
    )
}

function Definition({ term, children }: { term: React.ReactNode; children: React.ReactNode }): JSX.Element {
    return (
        <div>
            <dt className="text-primary">{term}</dt>
            <dd className="m-0 pl-[4ch] text-secondary">{children}</dd>
        </div>
    )
}

// `hog --version` starts with the logo's four colors.
function Version(): JSX.Element {
    const [open, setOpen] = useState(false)
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Button
                appearance="outline"
                size="sm"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="font-code"
            >
                $ hog --version
            </Button>
            {open && (
                <div className="flex w-fit items-center gap-3 px-1">
                    <span className="flex gap-0.5" aria-hidden="true">
                        {['bg-blue', 'bg-red', 'bg-yellow', 'bg-[rgb(var(--text-primary))]'].map((color) => (
                            <span key={color} className={`inline-block h-4 w-2 ${color}`} />
                        ))}
                    </span>
                    <span>
                        <Cmd>hog</Cmd> 1.x <span className="text-muted">(stable, darwin-arm64)</span>
                    </span>
                </div>
            )}
        </div>
    )
}

const QUERY = `hog query run "select properties.\\$browser as browser, count()
    from events where event = 'signed_up'
    group by browser order by 2 desc limit 3"`

const SAME_COMMAND = [
    {
        id: 'person',
        label: 'person',
        language: 'bash',
        code: `$ ${QUERY}

browser    count()
Chrome       1,204
Safari         611
Firefox        187
3 rows · 0.4s`,
    },
    {
        id: 'agent',
        label: 'agent',
        language: 'bash',
        code: `$ CLAUDECODE=1 ${QUERY}

{"columns":["browser","count()"],"rows":[["Chrome",1204],["Safari",611],["Firefox",187]],"hasMore":false}

# when the command fails:
{"error":{"code":"missing_scopes","message":"This tool needs insight:write","hint":"Run hog auth add insight:write","feedback":"hog feedback --area api"}}`,
    },
]

function SameCommand(): JSX.Element {
    return (
        <div className="mt-6">
            <p className="m-0 text-primary">Same command. Who&apos;s asking?</p>
            <CodeBlock snippets={SAME_COMMAND} showCopy={false} />
        </div>
    )
}

function ExitCode({ code, highlight, children }: { code: number; highlight?: boolean; children: React.ReactNode }) {
    return (
        <div
            className={`-mx-[1ch] grid w-fit grid-cols-[3ch_minmax(0,1fr)] gap-x-[2ch] rounded-sm px-[1ch] ${
                highlight ? 'bg-yellow/15' : ''
            }`}
        >
            <dt className={`font-bold ${highlight ? 'text-red dark:text-yellow' : 'text-primary'}`}>{code}</dt>
            <dd className="m-0">{children}</dd>
        </div>
    )
}

function ManPage({ onReadAsAgent }: { onReadAsAgent: () => void }): JSX.Element {
    const rootRef = useRef<HTMLDivElement>(null)

    return (
        <div ref={rootRef} className="not-prose mx-auto w-full max-w-4xl font-code text-15 leading-6 text-secondary">
            <header className="flex items-baseline justify-between gap-4 text-primary">
                <span>HOG(1)</span>
                <span className="hidden @md/reader-content:inline">PostHog Programmers Manual</span>
                <span>HOG(1)</span>
            </header>
            <nav
                aria-label="Sections"
                className="sticky top-0 z-10 mt-4 flex flex-wrap gap-x-[1ch] bg-primary py-2 text-muted"
            >
                {[
                    ['name', 'NAME'],
                    ['synopsis', 'SYNOPSIS'],
                    ['description', 'DESCRIPTION'],
                    ['setup', 'SETUP'],
                    ['commands', 'COMMANDS'],
                    ['agents', 'AGENTS'],
                    ['exit-status', 'EXIT STATUS'],
                    ['environment', 'ENVIRONMENT'],
                    ['files', 'FILES'],
                    ['see-also', 'SEE ALSO'],
                    ['bugs', 'BUGS'],
                ].map(([id, label]) => (
                    <a key={id} href={`#${id}`} className="text-muted hover:text-primary">
                        {label}
                    </a>
                ))}
            </nav>

            <div className="mt-6 flex flex-col gap-6">
                <Section id="name" title="NAME">
                    <h1 className="m-0 text-15 font-bold uppercase leading-6 text-primary">
                        hog - PostHog, from the command line
                    </h1>
                    <p className="m-0 mt-6 max-w-2xl">
                        Install PostHog in your app with one command. Then use PostHog without a browser. You, your
                        coding agent, and your CI use the same tool.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                        <Version />
                        <span>
                            <AgentLink mdPath={MD_PATH} onClick={onReadAsAgent} />
                        </span>
                    </div>
                </Section>

                <Section id="synopsis" title="SYNOPSIS">
                    <p className="m-0 mb-6 text-primary">
                        <Cmd>hog</Cmd> [<Arg>options</Arg>] <Arg>command</Arg> [<Arg>args</Arg>...]
                    </p>
                    <InstallCTA heading="install it" />
                </Section>

                <Section id="description" title="DESCRIPTION">
                    <div className="max-w-3xl space-y-6">
                        <p className="m-0">
                            <Cmd>hog</Cmd> does two jobs.
                        </p>
                        <p className="m-0">
                            <Cmd>It installs PostHog in your app.</Cmd> <Cmd>hog setup</Cmd> does this one step at a
                            time. It starts in a folder without PostHog, and it stops when PostHog receives events from
                            your app. Your agent writes the code. You click one button in a browser.
                        </p>
                        <p className="m-0">
                            <Cmd>Then it lets you use PostHog without the PostHog app.</Cmd> You can run SQL and call
                            any tool in the PostHog MCP catalog. You can also upload source maps in CI, keep endpoints
                            in git, and generate typed SDKs from your events.
                        </p>
                        <p className="m-0">
                            hog finds out who runs it, and it changes its output to match. A person at a terminal gets
                            tables and color. An agent, a pipe, or a script gets JSON. The exit code tells what
                            happened, so nobody has to read an error message to know the result.
                        </p>
                        <p className="m-0">
                            <Code>hog</Code> replaces <Code>posthog-cli</Code>. hog is open source. Its code is in the{' '}
                            <Lnk to="https://github.com/PostHog/hog">PostHog/hog repo</Lnk>.
                        </p>
                    </div>
                </Section>

                <Section id="setup" title="SETUP">
                    <p className="m-0 max-w-3xl">
                        <Cmd>hog setup</Cmd> does the current step. Then it continues through each step that needs no
                        person and no agent. It stops at the first step that needs a person or an agent. After each
                        step, the agent runs hog setup again. <Code>hog setup status</Code> shows the current step and
                        changes nothing. A person at a terminal gets the Wizard, PostHog&apos;s setup agent, instead.{' '}
                        <Code>hog wizard</Code> is another name for <Code>hog setup</Code>.
                    </p>
                    <SetupLadder />
                    <p className="m-0 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-13">
                        <span>
                            <span className="text-blue">agent</span> decides
                        </span>
                        <span>
                            <span className="text-red dark:text-yellow">you</span> click a button
                        </span>
                        <span>
                            <span className="text-green">hog</span> does it alone
                        </span>
                    </p>
                </Section>

                <Section id="commands" title="COMMANDS">
                    <div className="flex flex-col gap-6">
                        <div>
                            <h3 className={GROUP_HEADING}>Ask your data</h3>
                            <dl className="m-0 space-y-6">
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog query run</Cmd> <Arg>query</Arg>
                                        </>
                                    }
                                >
                                    Runs a SQL query on your events. <Code>-</Code> makes it read the query from stdin.{' '}
                                    <Code>hog query check</Code> checks a query and does not run it.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog api search</Cmd> <Arg>keywords</Arg>
                                        </>
                                    }
                                >
                                    Finds a tool in the PostHog MCP catalog. <Code>hog api info</Code> shows what the
                                    tool does and the input that it needs.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog api call</Cmd> <Arg>tool</Arg> [<Arg>input</Arg>]
                                        </>
                                    }
                                >
                                    Calls a tool. Your shell can do all that the MCP can do, such as flags, insights,
                                    dashboards, experiments, and surveys. <Code>--dry-run</Code> checks the input only.
                                    Destructive tools need <Code>--confirm</Code>.
                                </Definition>
                            </dl>
                        </div>

                        <div>
                            <h3 className={GROUP_HEADING}>Ship from CI</h3>
                            <dl className="m-0 space-y-6">
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog error-tracking process</Cmd> [<Arg>paths</Arg>...]
                                        </>
                                    }
                                >
                                    Injects, bundles, and uploads source maps, dSYMs, ProGuard mappings, and other debug
                                    symbols. Then your stack traces show your source code. <Code>hog et</Code> is the
                                    short name.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog endpoints</Cmd> pull | diff | push
                                        </>
                                    }
                                >
                                    Keeps endpoints as YAML files in your repository. <Code>diff</Code> exits with code
                                    1 when an endpoint in PostHog is different from its file. Then CI finds the drift
                                    before you do.
                                </Definition>
                                <Definition term={<Cmd>hog schema pull</Cmd>}>
                                    Generates a typed SDK (TypeScript, Go, or Python) from your event definitions.{' '}
                                    <Code>hog schema status</Code> fails when the SDK is out of date.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog ci setup</Cmd> --scope <Arg>scopes</Arg>
                                        </>
                                    }
                                >
                                    Lets GitHub Actions, GitLab, and Depot CI log in with the OIDC token of the job. You
                                    keep no API key in your CI secrets.
                                </Definition>
                            </dl>
                        </div>

                        <div>
                            <h3 className={GROUP_HEADING}>Teach your agent</h3>
                            <dl className="m-0 space-y-6">
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog skills</Cmd> list | search | read | add
                                        </>
                                    }
                                >
                                    Step-by-step guides for PostHog tasks. An agent reads a skill when a task needs it.
                                    You can also <Code>add</Code> a skill to <Code>.claude/skills/</Code> or{' '}
                                    <Code>.agents/skills/</Code>.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog commands</Cmd> -o json
                                        </>
                                    }
                                >
                                    Lists each command, its options, and the scopes that it needs. This is the manual
                                    for readers who prefer braces.
                                </Definition>
                                <Definition term={<Cmd>hog mcp add</Cmd>}>
                                    Connects the PostHog MCP server to your agent. It uses OAuth, so the config file
                                    holds no key.
                                </Definition>
                            </dl>
                        </div>

                        <div>
                            <h3 className={GROUP_HEADING}>Housekeeping</h3>
                            <dl className="m-0 space-y-6">
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog auth</Cmd> login | add | status | logout
                                        </>
                                    }
                                >
                                    Logs in with a device code, as a TV app does. You approve the login in the browser.
                                    hog keeps the token in your system keychain.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog upgrade</Cmd> [--check] [--channel beta]
                                        </>
                                    }
                                >
                                    Updates hog and checks the checksum of the download. hog never updates itself
                                    without your command.
                                </Definition>
                                <Definition
                                    term={
                                        <>
                                            <Cmd>hog feedback</Cmd> [<Arg>message</Arg>]
                                        </>
                                    }
                                >
                                    Sends a message to the team that builds hog. Each error ends with this command,
                                    ready to run.
                                </Definition>
                            </dl>
                        </div>

                        <p className="m-0">
                            The <Lnk to="/docs/cli">CLI docs</Lnk> list every command. You can also run{' '}
                            <Code>hog help</Code>.
                        </p>
                    </div>
                </Section>

                <Section id="agents" title="AGENTS">
                    <p className="m-0 max-w-3xl">
                        hog finds out when a coding agent runs it. It reads the environment variables that agents set:{' '}
                        <Code>CLAUDECODE</Code>, <Code>CODEX_SANDBOX</Code>, <Code>CURSOR_AGENT</Code>,{' '}
                        <Code>GEMINI_CLI</Code>, and <Code>AI_AGENT</Code>. Then hog changes its output for the agent.
                    </p>
                    <SameCommand />
                    <dl className="m-0 mt-6 max-w-3xl space-y-6">
                        {[
                            [
                                'JSON by default',
                                <>
                                    Agents, pipes, and scripts get JSON. People get tables. <Code>-o text</Code> or{' '}
                                    <Code>-o json</Code> sets the format yourself.
                                </>,
                            ],
                            [
                                'Errors with a next step',
                                <>
                                    hog writes one JSON object to stderr. The <Code>hint</Code> names the command to run
                                    next. The <Code>feedback</Code> field gives a command to report the error if the
                                    hint is wrong.
                                </>,
                            ],
                            [
                                'No keys in the chat',
                                <>
                                    When an agent runs <Code>hog auth login</Code>, hog gives the agent a link and a
                                    code for you. Then hog exits. You approve the login in the browser. The agent
                                    completes the login with <Code>hog auth login --wait</Code>. The model never sees
                                    your password.
                                </>,
                            ],
                            [
                                'Skills on demand',
                                <>
                                    You install no skills before you start. The agent runs{' '}
                                    <Code>hog skills search</Code> and reads the skill that it needs. Then it continues
                                    the task.
                                </>,
                            ],
                            [
                                'Your call',
                                <>
                                    <Code>HOG_AGENT=1</Code> forces agent mode. <Code>HOG_AGENT=0</Code> stops the
                                    detection.
                                </>,
                            ],
                        ].map(([term, description]) => (
                            <div key={term as string}>
                                <dt className="font-bold text-primary">{term}</dt>
                                <dd className="m-0 pl-[4ch]">{description}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>

                <Section id="exit-status" title="EXIT STATUS">
                    <p className="m-0 max-w-3xl">
                        The exit code says what happened, so a script or an agent can branch without reading stderr.
                    </p>
                    <dl className="m-0 mt-6 w-fit max-w-3xl">
                        <ExitCode code={0}>The command worked.</ExitCode>
                        <ExitCode code={1}>
                            The command failed, or a check found problems, for example drift from{' '}
                            <Code>hog endpoints diff</Code>.
                        </ExitCode>
                        <ExitCode code={2}>A usage error, such as an unknown option.</ExitCode>
                        <ExitCode code={3} highlight>
                            <span className="flex flex-wrap items-baseline gap-x-3">
                                <span className="text-primary">
                                    A person has to act, such as to log in or approve in the browser.
                                </span>
                                <span className="font-bold text-red dark:text-yellow">&lt;- that&apos;s you</span>
                            </span>
                        </ExitCode>
                        <ExitCode code={4}>
                            The work started and is still running. The output names the <Code>--wait</Code> command that
                            continues the work.
                        </ExitCode>
                    </dl>
                </Section>

                <Section id="environment" title="ENVIRONMENT">
                    <dl className="m-0 max-w-3xl space-y-6">
                        <Definition term={<Cmd>HOG_PERSONAL_API_KEY, HOG_PROJECT_ID</Cmd>}>
                            Use these in CI providers without OIDC, and in other environments without a browser.
                        </Definition>
                        <Definition term={<Cmd>HOG_HOST</Cmd>}>
                            Defaults to <Code>https://us.posthog.com</Code>. Set it for EU Cloud or for self-hosted
                            PostHog.
                        </Definition>
                        <Definition term={<Cmd>HOG_OUTPUT</Cmd>}>
                            <Code>text</Code> or <Code>json</Code>, for all callers. It sets only the format, so use{' '}
                            <Code>HOG_AGENT=0</Code> to turn agent detection off.
                        </Definition>
                        <Definition term={<Cmd>NO_COLOR</Cmd>}>
                            Removes the colors, the bar chart spinner, and the logo. We&apos;ll try not to take it
                            personally.
                        </Definition>
                    </dl>
                </Section>

                <Section id="files" title="FILES">
                    <dl className="m-0 max-w-3xl space-y-6">
                        <Definition
                            term={
                                <>
                                    <Cmd>posthog.json</Cmd>(5)
                                </>
                            }
                        >
                            Holds the host and the project for this folder. It never holds keys, so you can commit it to
                            git.
                        </Definition>
                        <Definition term={<Cmd>AGENTS.md</Cmd>}>
                            hog setup writes a note between <Code>&lt;!-- posthog:setup:start --&gt;</Code> and{' '}
                            <Code>&lt;!-- posthog:setup:end --&gt;</Code>. The note tells the next agent session about
                            hog. hog changes nothing outside the markers.
                        </Definition>
                        <Definition term={<Cmd>~/.posthog/setup/</Cmd>}>
                            The setup progress of each folder. There is one file for each folder.
                        </Definition>
                        <Definition term={<Cmd>your system keychain</Cmd>}>
                            Holds a short-lived token for one project. hog renews the token automatically.
                        </Definition>
                    </dl>
                </Section>

                <Section id="see-also" title="SEE ALSO">
                    <dl className="m-0 max-w-3xl space-y-6">
                        <Definition
                            term={
                                <>
                                    <Lnk to="/mcp">mcp</Lnk>(7)
                                </>
                            }
                        >
                            The PostHog MCP server. Use the MCP when your agent has no shell. Use hog when your agent
                            has a shell. Also use hog to pipe, filter, and script data before it goes into the context
                            window.
                        </Definition>
                        <Definition
                            term={
                                <>
                                    <Lnk to="/docs/cli">docs/cli</Lnk>(7)
                                </>
                            }
                        >
                            The full documentation for each command and option.
                        </Definition>
                        <Definition
                            term={
                                // Retired, so it looks disabled. It still links to the migration guide.
                                <Link
                                    to="/docs/cli/migrating"
                                    state={{ newWindow: true }}
                                    className="text-muted line-through hover:text-secondary"
                                >
                                    posthog-cli(1)
                                </Link>
                            }
                        >
                            Retired. hog replaces it. <Code>hog auth migrate</Code> moves your login to hog.
                        </Definition>
                    </dl>
                </Section>

                <Section id="bugs" title="BUGS">
                    <p className="m-0 mb-6">
                        To report a bug, use <Cmd>hog feedback</Cmd>. We read every report. Yes, even the angry ones.
                    </p>
                    <Snippet text='hog feedback "the man page made me smile"' />
                </Section>

                <Section id="authors" title="AUTHORS">
                    <p className="m-0">
                        Written by <Lnk to="/people">PostHog</Lnk>, a company of developers and a suspicious number of
                        hedgehogs.
                    </p>
                </Section>

                <Section id="install" title="NEXT STEP">
                    <p className="m-0 mb-6">That is the full manual. Install hog and run hog setup.</p>
                    <InstallCTA />
                    <p className="m-0 mt-6">
                        hog is free and open source. If you do not have a PostHog account, <Code>hog setup</Code> lets
                        you sign up on the login page.
                    </p>
                </Section>

                <footer className="flex items-baseline justify-between gap-4 text-primary">
                    <span>hog 1.x</span>
                    <span>December 2026</span>
                    <span>HOG(1)</span>
                </footer>
            </div>
            <Pager rootRef={rootRef} />
        </div>
    )
}

const seoTitle = 'hog, the PostHog CLI – Set up and use PostHog from your terminal'
const seoDescription =
    'hog installs PostHog in your app with one command, then lets you and your coding agents query data, call any PostHog tool, and upload source maps from the terminal and CI.'

export default function CLIPage(): JSX.Element {
    const [reader, setReader] = useState<'human' | 'agent'>('human')
    const { appWindow } = useWindow()
    const { setWindowTitle } = useApp()

    useEffect(() => {
        if (appWindow) setWindowTitle(appWindow, 'hog')
    }, [])

    return (
        <>
            <SEO title={seoTitle} description={seoDescription} image="/images/og/default.png" />
            <Helmet>
                <link rel="alternate" type="text/markdown" href={`https://posthog.com${MD_PATH}`} />
            </Helmet>
            <ReaderView
                title="hog"
                hideTitle
                hideLeftSidebar
                hideRightSidebar
                hideMarkdownActions
                hideScrollFade
                proseSize="lg"
                showQuestions={false}
            >
                {reader === 'agent' ? (
                    <div className="mx-auto w-full max-w-4xl font-code">
                        <AgentView brief={buildCliBrief()} mdPath={MD_PATH} onBack={() => setReader('human')} />
                    </div>
                ) : (
                    <ManPage onReadAsAgent={() => setReader('agent')} />
                )}
            </ReaderView>
        </>
    )
}
