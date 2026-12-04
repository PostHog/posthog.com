import React, { useState } from 'react'
import { CallToAction } from 'components/CallToAction'
import { Logo } from '@posthog/brand/logo'
import { useUser } from 'hooks/useUser'
import usePostHog from 'hooks/usePostHog'
import { useToast } from '../../../context/Toast'
import { startPostHogOAuth } from 'lib/posthogOAuth'
import { isPostHogEmail } from 'lib/employee'
import { IconCheck } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import { startDiscordLink } from 'lib/discordOAuth'

// Account-settings section for linking/unlinking PostHog OAuth.
//  - Employee accounts (provider 'posthog') are OAuth-only: shown connected,
//    disconnect disabled (the backend refuses to unlink a passwordless account).
//  - Community accounts (provider 'local') can connect (additive, keeps password)
//    and disconnect freely.
const ConnectedAccounts: React.FC<{ hideHeading?: boolean; stacked?: boolean; onDiscordChange?: () => void }> = ({
    hideHeading = false,
    stacked = false,
    onDiscordChange,
}) => {
    const { user, unlinkProvider } = useUser()
    const posthog = usePostHog()
    const { addToast } = useToast()
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    if (!user) return null

    // Employee status is the email domain, NOT the provider — a community member
    // who created their account via OAuth also has provider 'posthog' but is not an
    // employee.
    const isEmployee = isPostHogEmail(user.email)
    // Accounts with no password (employees AND OAuth-created community accounts)
    // can't disconnect — it would lock them out. provider 'local' means a password
    // exists, so a linked local account is the only safely-disconnectable case.
    const isOAuthOnly = user.provider === 'posthog'
    const isLinked = isOAuthOnly || !!user.hasPosthogLogin

    const handleConnect = async () => {
        setBusy(true)
        setError(null)
        const res = await startPostHogOAuth({
            intent: 'link',
            posthog,
            onUnavailable: (message) => setError(message),
        })
        if (!res.ok) {
            setBusy(false)
        }
    }

    const handleDisconnect = async () => {
        setBusy(true)
        setError(null)
        const res = await unlinkProvider()
        setBusy(false)
        if ('error' in res) {
            setError(res.error || 'Could not disconnect PostHog.')
            return
        }
        addToast({ title: 'PostHog login disconnected', description: 'You can reconnect anytime.' })
    }

    return (
        <div data-scheme="primary" className="space-y-2 text-primary">
            {!hideHeading && <h2>Connected accounts</h2>}
            <div className={`flex gap-3 @container ${stacked ? 'flex-col' : 'items-center justify-between'}`}>
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center size-10 shrink-0 rounded border border-primary bg-primary">
                        <Logo layout="logomark" className="w-6 h-auto dark:hidden" />
                        <Logo layout="logomark" variant="mono" className="hidden w-6 h-auto dark:block" />
                    </div>
                    <div className="min-w-0">
                        <p className="m-0 font-semibold leading-tight">PostHog</p>
                        <p className="m-0 text-sm text-muted">
                            {isLinked ? 'Sign in with your PostHog account' : 'Connect to sign in with PostHog'}
                        </p>
                    </div>
                </div>
                <div className={`flex items-center gap-2 ${stacked ? 'justify-between' : 'shrink-0'}`}>
                    {isLinked && (
                        <span
                            className="inline-flex items-center gap-1 rounded-full border border-green/30 bg-green/10 px-2 py-0.5 text-sm font-semibold text-green"
                            title={isOAuthOnly && !isEmployee ? 'Set a password to disconnect' : undefined}
                        >
                            <IconCheck className="size-3.5" />
                            Connected
                        </span>
                    )}
                    {!isLinked ? (
                        <CallToAction type="secondary" size="sm" disabled={busy} onClick={handleConnect}>
                            Connect
                        </CallToAction>
                    ) : isEmployee ? (
                        <span className="text-sm text-muted" title="Required for PostHog employees">
                            Required
                        </span>
                    ) : !isOAuthOnly ? (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={handleDisconnect}
                            className="text-red dark:text-yellow text-sm font-bold disabled:opacity-50"
                        >
                            Disconnect
                        </button>
                    ) : null}
                </div>
            </div>
            {error && <p className="text-red text-sm font-bold m-0">{error}</p>}
            <DiscordAccountRow stacked={stacked} onDiscordChange={onDiscordChange} />
        </div>
    )
}

const ConnectedPill = () => (
    <span className="inline-flex items-center gap-1 rounded-full border border-green/30 bg-green/10 px-2 py-0.5 text-sm font-semibold text-green">
        <IconCheck className="size-3.5" />
        Connected
    </span>
)

const DiscordAccountRow: React.FC<{ stacked: boolean; onDiscordChange?: () => void }> = ({
    stacked,
    onDiscordChange,
}) => {
    const { user, getJwt, unlinkDiscord } = useUser()
    const { addToast } = useToast()
    const [isBusy, setIsBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const isDiscordLinked = !!user?.profile?.discordId

    const handleConnect = async () => {
        setIsBusy(true)
        setError(null)
        const failure = await startDiscordLink(await getJwt())
        if (!failure) return
        setIsBusy(false)
        setError(failure.error)
    }

    const handleDisconnect = async () => {
        setIsBusy(true)
        setError(null)
        const result = await unlinkDiscord()
        setIsBusy(false)
        if ('error' in result) {
            setError(result.error)
            return
        }
        onDiscordChange?.()
        addToast({ title: 'Discord disconnected', description: 'You can reconnect anytime.' })
    }

    return (
        <>
            <div className={`flex gap-3 @container pt-2 ${stacked ? 'flex-col' : 'items-center justify-between'}`}>
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center size-10 shrink-0 rounded border border-primary bg-primary">
                        <IconDiscord className="size-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="m-0 font-semibold leading-tight">Discord</p>
                        <p className="m-0 text-sm text-muted">
                            {isDiscordLinked ? 'Shown on your profile' : 'Show your Discord on your profile'}
                        </p>
                    </div>
                </div>
                <div className={`flex items-center gap-2 ${stacked ? 'justify-between' : 'shrink-0'}`}>
                    {isDiscordLinked && <ConnectedPill />}
                    {isDiscordLinked ? (
                        <button
                            type="button"
                            disabled={isBusy}
                            onClick={handleDisconnect}
                            className="text-red dark:text-yellow text-sm font-bold disabled:opacity-50"
                        >
                            Disconnect
                        </button>
                    ) : (
                        <CallToAction type="secondary" size="sm" onClick={handleConnect} disabled={isBusy}>
                            Connect
                        </CallToAction>
                    )}
                </div>
            </div>
            {error && <p className="text-red text-sm font-bold m-0">{error}</p>}
        </>
    )
}

export default ConnectedAccounts
