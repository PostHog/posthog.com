import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { useApp } from '../../context/App'
import { useWindow } from '../../context/Window'
import SEO from 'components/seo'
import Link from 'components/Link'
import ReaderView from 'components/ReaderView'
import HoggieImage from 'components/HoggieImage'
import { CodeBlock } from 'components/CodeBlock'
import { AgentLink, AgentView } from 'components/AgentBrief'
import { buildCliBrief } from './agentBrief'
import { AGENT_PROMPT, INSTALL_OPTIONS } from './install'
import SetupLadder from './SetupLadder'
import Pager from './Pager'
import hedgehogPeekOverPng from 'hoggies/peek-over.png'
import hedgehogStampApprovedPng from 'hoggies/stamp-approved.png'
import hedgehogSleepyPng from 'hoggies/sleepy.png'
import hedgehogLevelUpPng from 'hoggies/level-up.png'
import hedgehogXRayPng from 'hoggies/x-ray.png'
import hedgehogRobotPng from 'hoggies/robot.png'
import hedgehogMailboxPng from 'hoggies/mailbox.png'

const MD_PATH = '/cli.md'

// Man page text styles. `arg` underlines an argument, as a terminal man page does.
const Cmd = ({ children }: { children: React.ReactNode }) => <span className="font-code font-bold">{children}</span>
const Arg = ({ children }: { children: React.ReactNode }) => (
    <span className="underline decoration-1 underline-offset-[3px]">{children}</span>
)
const Code = ({ children }: { children: React.ReactNode }) => (
    <code className="whitespace-nowrap border-0 bg-transparent p-0 font-code text-[0.92em] text-primary">
        {children}
    </code>
)
const Lnk = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link to={to} state={{ newWindow: true }} className="font-semibold underline underline-offset-[3px]">
        {children}
    </Link>
)

const INDENT = 'pl-[2ch] @xl/reader-content:pl-[7ch]'
// Two columns from @4xl up: the text, and a gutter for the hedgehogs. Under @4xl the gutter is hidden.
const WITH_MARGIN = 'grid gap-x-10 @4xl/reader-content:grid-cols-[minmax(0,1fr)_11rem]'

function Section({
    id,
    title,
    margin,
    children,
}: {
    id: string
    title: string
    margin?: React.ReactNode
    children: React.ReactNode
}): JSX.Element {
    return (
        <section id={id} data-section={title} className={`scroll-mt-6 ${WITH_MARGIN}`}>
            <div className="min-w-0">
                <h2 className="m-0 font-code text-sm font-bold tracking-[0.04em]">{title}</h2>
                <div className={`mt-3 ${INDENT}`}>{children}</div>
            </div>
            {margin}
        </section>
    )
}

// A hedgehog's note in the right gutter. Hidden under @4xl, where there is no gutter.
function MarginNote({
    src,
    alt,
    note,
    rotate = '-rotate-2',
    className = '',
    imgClassName = 'w-32',
}: {
    src: string
    alt: string
    note: React.ReactNode
    rotate?: string
    className?: string
    imgClassName?: string
}): JSX.Element {
    return (
        <aside className={`hidden flex-col items-start gap-3 @4xl/reader-content:flex ${className}`}>
            <HoggieImage src={src} alt={alt} className={`shrink-0 transition-transform ${imgClassName}`} />
            <p className={`m-0 font-squeak text-lg leading-tight text-secondary ${rotate}`}>{note}</p>
        </aside>
    )
}

function Definition({ term, children }: { term: React.ReactNode; children: React.ReactNode }): JSX.Element {
    return (
        <div>
            <dt className="font-code text-sm">{term}</dt>
            <dd className="m-0 pl-[4ch] text-secondary">{children}</dd>
        </div>
    )
}

function CopyLine({ prefix, text, prefixClassName }: { prefix: string; text: string; prefixClassName: string }) {
    // Show "copied" only after the write works. Without clipboard access, say so: the text is still selectable.
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
    return (
        <div className="flex items-center gap-2 rounded border border-primary bg-accent py-2 pl-3 pr-2">
            <code className="min-w-0 flex-1 border-0 bg-transparent p-0 font-code text-sm text-primary">
                <span className={`select-none ${prefixClassName}`}>{prefix} </span>
                {text}
            </code>
            <button
                type="button"
                onClick={async () => {
                    try {
                        await navigator.clipboard.writeText(text)
                        setStatus('copied')
                    } catch {
                        setStatus('failed')
                    }
                    setTimeout(() => setStatus('idle'), 1400)
                }}
                className="shrink-0 rounded border border-primary bg-primary px-2 py-1 font-code text-xs text-secondary hover:text-primary"
            >
                {status === 'copied' ? 'copied' : status === 'failed' ? 'copy failed' : 'copy'}
            </button>
        </div>
    )
}

// The four install commands as tabs, the same as the docs snippet (hog-install.mdx).
function InstallTabs(): JSX.Element {
    const [current, setCurrent] = useState(INSTALL_OPTIONS[0])
    return (
        <CodeBlock currentLanguage={current} onChange={setCurrent} showAskAI={false}>
            {INSTALL_OPTIONS}
        </CodeBlock>
    )
}

function Install({ heading }: { heading?: string }): JSX.Element {
    return (
        <div className="not-prose">
            {heading && <p className="m-0 mb-2 text-sm font-semibold">{heading}</p>}
            <InstallTabs />
            <p className="m-0 mt-5 text-sm font-semibold">Or give it to your agent</p>
            <p className="m-0 mb-2 mt-1 text-sm text-secondary">
                Paste this prompt into Claude Code, Codex, or Cursor. The agent reads the script, installs hog, and runs
                the setup.
            </p>
            <CopyLine prefix=">" prefixClassName="text-red dark:text-yellow" text={AGENT_PROMPT} />
        </div>
    )
}

// `hog --version` starts with the logo's four colors.
function Version(): JSX.Element {
    const [open, setOpen] = useState(false)
    return (
        <div className="flex flex-wrap items-center gap-2 font-code text-sm">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="rounded border border-primary bg-accent px-2 py-1 text-secondary hover:text-primary"
            >
                $ hog --version
            </button>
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

function SameCommand(): JSX.Element {
    const [reader, setReader] = useState<'person' | 'agent'>('person')
    const agent = reader === 'agent'
    return (
        <div className="mt-5 overflow-hidden rounded border border-primary">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary bg-accent px-3 py-2">
                <span className="font-code text-xs text-secondary">Same command. Who&apos;s asking?</span>
                <div className="flex overflow-hidden rounded border border-primary font-code text-xs" role="group">
                    {(['person', 'agent'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={reader === option}
                            onClick={() => setReader(option)}
                            className={`px-2.5 py-1 first:border-r first:border-primary ${
                                reader === option
                                    ? 'bg-[rgb(var(--text-primary))] text-[rgb(var(--bg))]'
                                    : 'text-secondary hover:text-primary'
                            }`}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            </div>
            <div className="bg-[#1F1E1D] p-4 font-code text-[13px] leading-relaxed text-[#E8E6E3]">
                <p className="m-0 whitespace-pre-wrap break-words">
                    <span className="text-[#8F8B85]">{agent ? 'CLAUDECODE=1 ' : ''}$ </span>
                    hog query run &quot;select properties.$browser as browser, count() from events where event =
                    &apos;signed_up&apos; group by browser order by 2 desc limit 3&quot;
                </p>
                {agent ? (
                    <div className="mt-3">
                        <pre className="m-0 whitespace-pre-wrap break-all bg-transparent p-0 text-inherit">
                            {
                                '{"columns":["browser","count()"],"rows":[["Chrome",1204],["Safari",611],["Firefox",187]],"hasMore":false}'
                            }
                        </pre>
                        <p className="m-0 mt-3 text-[#8F8B85]"># when the command fails:</p>
                        <pre className="m-0 whitespace-pre-wrap break-all bg-transparent p-0 text-inherit">
                            {
                                '{"error":{"code":"missing_scopes","message":"This tool needs insight:write","hint":"Run hog auth add insight:write","feedback":"hog feedback --area api"}}'
                            }
                        </pre>
                    </div>
                ) : (
                    <pre className="m-0 mt-3 overflow-x-auto bg-transparent p-0 text-inherit">
                        <span className="text-[#D97757]">browser</span>
                        {'    '}
                        <span className="text-[#D97757]">count()</span>
                        {'\nChrome       1,204\nSafari         611\nFirefox        187\n'}
                        <span className="text-[#8F8B85]">3 rows · 0.4s</span>
                    </pre>
                )}
            </div>
        </div>
    )
}

function ExitCode({ code, highlight, children }: { code: number; highlight?: boolean; children: React.ReactNode }) {
    return (
        <div className={`grid grid-cols-[3ch_minmax(0,1fr)] gap-x-4 py-2.5 ${highlight ? 'bg-yellow/15 pr-2' : ''}`}>
            <dt className={`font-code font-bold ${highlight ? 'pl-1 text-red dark:text-yellow' : ''}`}>{code}</dt>
            <dd className="m-0">{children}</dd>
        </div>
    )
}

function ManPage({ onReadAsAgent }: { onReadAsAgent: () => void }): JSX.Element {
    const rootRef = useRef<HTMLDivElement>(null)
    const [stamped, setStamped] = useState(false)
    const onLogin = useCallback((approved: boolean) => setStamped(approved), [])

    return (
        <div ref={rootRef} className="not-prose mx-auto w-full max-w-5xl text-base text-primary">
            <header className="flex items-baseline justify-between gap-4 border-b border-primary pb-2 font-code text-xs text-secondary @md/reader-content:text-sm">
                <span>HOG(1)</span>
                <span className="hidden @md/reader-content:inline">PostHog Manual</span>
                <span>HOG(1)</span>
            </header>
            <nav aria-label="Sections" className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-code text-xs text-muted">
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

            <div className="mt-6 flex flex-col gap-12">
                <Section id="name" title="NAME">
                    <h1 className="m-0 font-code text-xl font-bold leading-snug @xl/reader-content:text-2xl">
                        hog <span className="font-normal text-muted">-</span> PostHog, from the command line
                    </h1>
                    <p className="m-0 mt-2 max-w-2xl text-secondary">
                        Install PostHog in your app with one command. Then use PostHog without a browser. You, your
                        coding agent, and your CI use the same tool.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-secondary">
                        <Version />
                        <span>
                            <AgentLink mdPath={MD_PATH} onClick={onReadAsAgent} />
                        </span>
                    </div>
                </Section>

                <Section
                    id="synopsis"
                    title="SYNOPSIS"
                    margin={
                        <MarginNote
                            src={hedgehogPeekOverPng}
                            alt="A hedgehog peeking over a wall"
                            note="We check the checksum, so you can pipe to sh in peace."
                            className="pt-10"
                        />
                    }
                >
                    <p className="m-0 mb-5 font-code text-sm leading-relaxed">
                        <Cmd>hog</Cmd> [<Arg>options</Arg>] <Arg>command</Arg> [<Arg>args</Arg>...]
                    </p>
                    <Install heading="Install it" />
                </Section>

                <Section id="description" title="DESCRIPTION">
                    <div className="max-w-3xl space-y-4 leading-relaxed">
                        <p className="m-0">
                            <Cmd>hog</Cmd> does two jobs.
                        </p>
                        <p className="m-0">
                            <strong>It installs PostHog in your app.</strong> <Cmd>hog setup</Cmd> does this one step at
                            a time. It starts in a folder without PostHog, and it stops when PostHog receives events
                            from your app. Your agent writes the code. You click one button in a browser.
                        </p>
                        <p className="m-0">
                            <strong>Then it lets you use PostHog without the PostHog app.</strong> You can run SQL and
                            call any tool in the PostHog MCP catalog. You can also upload source maps in CI, keep
                            endpoints in git, and generate typed SDKs from your events.
                        </p>
                        <p className="m-0">
                            hog finds out who runs it, and it changes its output to match. A person at a terminal gets
                            tables and color. An agent, a pipe, or a script gets JSON. The exit code tells what
                            happened, so nobody has to read an error message to know the result.
                        </p>
                        <p className="m-0 text-secondary">
                            <Code>hog</Code> replaces <Code>posthog-cli</Code>. hog is open source. Its code is in the{' '}
                            <Lnk to="https://github.com/PostHog/posthog/tree/master/hog">
                                hog folder of the PostHog repo
                            </Lnk>
                            .
                        </p>
                    </div>
                </Section>

                <Section
                    id="setup"
                    title="SETUP"
                    margin={
                        <MarginNote
                            src={hedgehogStampApprovedPng}
                            alt="A hedgehog stamping APPROVED"
                            note="Only the login step needs you. Check the code. Then click Approve."
                            rotate="rotate-1"
                            className="pt-24"
                            imgClassName={`w-36 ${stamped ? '-rotate-6 scale-105' : ''}`}
                        />
                    }
                >
                    <p className="m-0 max-w-3xl leading-relaxed">
                        <Cmd>hog setup</Cmd> does the current step. Then it continues through each step that needs no
                        person and no agent. It stops at the first step that needs a person or an agent. After each
                        step, the agent runs hog setup again. <Code>hog setup status</Code> shows the current step and
                        changes nothing.
                    </p>
                    <SetupLadder onLogin={onLogin} />
                    <p className="m-0 mt-3 flex flex-wrap gap-x-4 gap-y-1 font-code text-xs text-secondary">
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

                <Section
                    id="commands"
                    title="COMMANDS"
                    margin={
                        // Two notes, spread down the section next to "Ship from CI" and "Housekeeping".
                        <div className="hidden flex-col justify-around @4xl/reader-content:flex">
                            <MarginNote
                                src={hedgehogSleepyPng}
                                alt="A hedgehog asleep in bed with a laptop"
                                note="Readable stack traces, for the 3am version of you."
                            />
                            <MarginNote
                                src={hedgehogLevelUpPng}
                                alt="A hedgehog hitting a 1UP block"
                                note="hog upgrade. Extra life not included."
                                rotate="rotate-2"
                                imgClassName="w-28"
                            />
                        </div>
                    }
                >
                    <div className="flex flex-col gap-8">
                        <div>
                            <h3 className="m-0 text-base font-bold">Ask your data</h3>
                            <dl className="m-0 mt-2 space-y-3">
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
                            <h3 className="m-0 text-base font-bold">Ship from CI</h3>
                            <dl className="m-0 mt-2 space-y-3">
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
                            <h3 className="m-0 text-base font-bold">Teach your agent</h3>
                            <dl className="m-0 mt-2 space-y-3">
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
                            <h3 className="m-0 text-base font-bold">Housekeeping</h3>
                            <dl className="m-0 mt-2 space-y-3">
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

                        <p className="m-0 text-sm text-secondary">
                            The <Lnk to="/docs/cli">CLI docs</Lnk> list every command. You can also run{' '}
                            <Code>hog help</Code>.
                        </p>
                    </div>
                </Section>

                <Section
                    id="agents"
                    title="AGENTS"
                    margin={
                        <MarginNote
                            src={hedgehogXRayPng}
                            alt="A hedgehog standing next to its own X-ray skeleton"
                            note="Same hog. Agents just see the skeleton."
                            rotate="-rotate-1"
                            className="pt-10"
                            imgClassName="w-36"
                        />
                    }
                >
                    <p className="m-0 max-w-3xl leading-relaxed">
                        hog finds out when a coding agent runs it. It reads the environment variables that agents set:{' '}
                        <Code>CLAUDECODE</Code>, <Code>CODEX_SANDBOX</Code>, <Code>CURSOR_AGENT</Code>,{' '}
                        <Code>GEMINI_CLI</Code>, and <Code>AI_AGENT</Code>. Then hog changes its output for the agent.
                    </p>
                    <SameCommand />
                    <dl className="m-0 mt-6 max-w-3xl space-y-4">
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
                                <dt className="font-bold">{term}</dt>
                                <dd className="m-0 text-secondary">{description}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>

                <Section id="exit-status" title="EXIT STATUS">
                    <p className="m-0 max-w-3xl text-secondary">
                        The exit code says what happened, so a script or an agent can branch without reading stderr.
                    </p>
                    <dl className="m-0 mt-4 max-w-3xl divide-y divide-[rgb(var(--border))] border-y border-primary">
                        <ExitCode code={0}>The command worked.</ExitCode>
                        <ExitCode code={1}>
                            The command failed, or a check found problems, for example drift from{' '}
                            <Code>hog endpoints diff</Code>.
                        </ExitCode>
                        <ExitCode code={2}>A usage error, such as an unknown option.</ExitCode>
                        <ExitCode code={3} highlight>
                            <span className="flex flex-wrap items-baseline gap-x-3">
                                <span>A person has to act, such as to log in or approve in the browser.</span>
                                <span className="-rotate-2 font-squeak text-xl text-red dark:text-yellow">
                                    ← that&apos;s you.
                                </span>
                            </span>
                        </ExitCode>
                        <ExitCode code={4}>
                            The work started and is still running. The output names the <Code>--wait</Code> command that
                            continues the work.
                        </ExitCode>
                    </dl>
                </Section>

                <Section id="environment" title="ENVIRONMENT">
                    <dl className="m-0 max-w-3xl space-y-3">
                        <Definition term={<strong>HOG_PERSONAL_API_KEY, HOG_PROJECT_ID</strong>}>
                            Use these in CI providers without OIDC, and in other environments without a browser.
                        </Definition>
                        <Definition term={<strong>HOG_HOST</strong>}>
                            Defaults to <Code>https://us.posthog.com</Code>. Set it for EU Cloud or for self-hosted
                            PostHog.
                        </Definition>
                        <Definition term={<strong>HOG_OUTPUT</strong>}>
                            <Code>text</Code> or <Code>json</Code>, for all callers. It overrides the agent detection.
                        </Definition>
                        <Definition term={<strong>NO_COLOR</strong>}>
                            Removes the colors, the bar chart spinner, and the logo. We&apos;ll try not to take it
                            personally.
                        </Definition>
                    </dl>
                </Section>

                <Section id="files" title="FILES">
                    <dl className="m-0 max-w-3xl space-y-3">
                        <Definition
                            term={
                                <>
                                    <strong>posthog.json</strong>(5)
                                </>
                            }
                        >
                            Holds the host and the project for this folder. It never holds keys, so you can commit it to
                            git.
                        </Definition>
                        <Definition term={<strong>AGENTS.md</strong>}>
                            hog setup writes a note between <Code>&lt;!-- posthog:setup:start --&gt;</Code> and{' '}
                            <Code>&lt;!-- posthog:setup:end --&gt;</Code>. The note tells the next agent session about
                            hog. hog changes nothing outside the markers.
                        </Definition>
                        <Definition term={<strong>~/.posthog/setup/</strong>}>
                            The setup progress of each folder. There is one file for each folder.
                        </Definition>
                        <Definition term={<strong>your system keychain</strong>}>
                            Holds a short-lived token for one project. hog renews the token automatically.
                        </Definition>
                    </dl>
                </Section>

                <Section
                    id="see-also"
                    title="SEE ALSO"
                    margin={
                        <MarginNote
                            src={hedgehogRobotPng}
                            alt="A hedgehog inside a robot suit"
                            note="No shell? No problem. Try the MCP."
                            rotate="rotate-1"
                            className="pt-6"
                            imgClassName="w-28"
                        />
                    }
                >
                    <dl className="m-0 max-w-3xl space-y-3">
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

                <Section
                    id="bugs"
                    title="BUGS"
                    margin={
                        <MarginNote
                            src={hedgehogMailboxPng}
                            alt="A hedgehog reading a letter by a mailbox"
                            note="Yes, even the angry ones."
                        />
                    }
                >
                    <p className="m-0 mb-3">
                        To report a bug, use <Cmd>hog feedback</Cmd>. We read every report.
                    </p>
                    <CopyLine
                        prefix="$"
                        prefixClassName="text-muted"
                        text='hog feedback "the man page made me smile"'
                    />
                    <h2 className="m-0 mt-12 font-code text-sm font-bold tracking-[0.04em]">AUTHORS</h2>
                    <p className="m-0 mt-3">
                        Written by <Lnk to="/people">PostHog</Lnk>, a company of developers and a suspicious number of
                        hedgehogs.
                    </p>
                </Section>

                <div className={WITH_MARGIN}>
                    <section className="min-w-0 rounded border border-primary bg-accent p-5 @xl/reader-content:p-7">
                        <p className="m-0 mb-3 font-code text-xs text-secondary">That is the full manual. Next step:</p>
                        <Install />
                        <p className="m-0 mt-3 text-sm text-secondary">
                            hog is free and open source. If you do not have a PostHog account, <Code>hog setup</Code>{' '}
                            lets you sign up on the login page.
                        </p>
                    </section>
                </div>

                <footer className="flex items-baseline justify-between gap-4 border-t border-primary pt-2 font-code text-xs text-secondary @md/reader-content:text-sm">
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
                    <div className="mx-auto w-full max-w-5xl">
                        <AgentView brief={buildCliBrief()} mdPath={MD_PATH} onBack={() => setReader('human')} />
                    </div>
                ) : (
                    <ManPage onReadAsAgent={() => setReader('agent')} />
                )}
            </ReaderView>
        </>
    )
}
