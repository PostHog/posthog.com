import React, { useEffect, useRef, useState } from 'react'
import { IconCopy, IconSparkles } from '@posthog/icons'
import OSButton from 'components/OSButton'
import Link from 'components/Link'

// The providers that the MCP's provider-import tools can move a team from
const providers = ['Resend', 'Postmark', 'SendGrid', 'Mailgun', 'Mailchimp', 'Customer.io']

// How long the button says "Copied" before it can copy again
const COPIED_RESET_MS = 2000

type CopyPromptProps = {
    prompt: string
    skill?: string
    // The header text, such as "Guided tutorial prompt" on a tutorial
    label?: string
}

// The one box the Workflows docs use for "your agent can do this", so readers spot it on every page
export function CopyPrompt({ prompt, skill, label = 'Ask your agent' }: CopyPromptProps): JSX.Element {
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
    const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const copyAttemptRef = useRef(0)

    useEffect(() => {
        return () => {
            copyAttemptRef.current += 1
            if (resetTimerRef.current !== null) {
                clearTimeout(resetTimerRef.current)
            }
        }
    }, [])

    // The skill only shows in the header, so name it in the copied text for the agent to load it
    const textToCopy = skill ? `Using the PostHog ${skill} skill: ${prompt}` : prompt

    const scheduleReset = (): void => {
        if (resetTimerRef.current !== null) {
            clearTimeout(resetTimerRef.current)
        }
        resetTimerRef.current = setTimeout(() => {
            setStatus('idle')
            resetTimerRef.current = null
        }, COPIED_RESET_MS)
    }

    const handleCopy = (): void => {
        const attempt = ++copyAttemptRef.current
        if (!navigator.clipboard?.writeText) {
            setStatus('failed')
            scheduleReset()
            return
        }
        navigator.clipboard
            .writeText(textToCopy)
            .then(() => {
                if (attempt !== copyAttemptRef.current) {
                    return
                }
                setStatus('copied')
                scheduleReset()
            })
            .catch(() => {
                if (attempt !== copyAttemptRef.current) {
                    return
                }
                setStatus('failed')
                scheduleReset()
            })
    }

    const buttonLabel = status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy'

    return (
        <div className="not-prose my-3 rounded border border-primary">
            <div className="flex items-center gap-1.5 whitespace-nowrap rounded-t border-b border-primary bg-accent px-3 py-1.5 text-sm">
                <IconSparkles className="size-4 shrink-0 text-purple" />
                <span className="font-semibold text-purple">{label}</span>
                <span className="hidden text-secondary @md:inline">
                    with the <Link to="/docs/workflows/mcp">PostHog MCP</Link>
                </span>
                {skill && (
                    <span className="ml-auto min-w-0 truncate font-code text-xs text-secondary">
                        <Link to="/docs/workflows/skills" title={`Uses the ${skill} skill`}>
                            {skill}
                        </Link>
                    </span>
                )}
            </div>
            <div className="flex items-start gap-2 rounded-b bg-primary px-3 py-2">
                <span className="flex-1 pt-0.5 font-code text-sm">“{prompt}”</span>
                <OSButton size="sm" icon={<IconCopy />} onClick={handleCopy}>
                    {buttonLabel}
                </OSButton>
            </div>
        </div>
    )
}

export default function SwitchPrompt(): JSX.Element {
    const [provider, setProvider] = useState(providers[0])
    return (
        <div className="not-prose my-4">
            <div className="mb-2 flex flex-wrap gap-1.5">
                {providers.map((p) => (
                    <button
                        key={p}
                        type="button"
                        aria-pressed={provider === p}
                        onClick={() => setProvider(p)}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            provider === p ? 'border-red bg-red text-white' : 'border-primary text-secondary'
                        }`}
                    >
                        {p}
                    </button>
                ))}
            </div>
            <CopyPrompt
                key={provider}
                prompt={`Move our email from ${provider} to PostHog.`}
                skill={provider === 'Customer.io' ? 'migrating-from-customer-io' : 'migrating-from-email-providers'}
            />
        </div>
    )
}
