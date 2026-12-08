import React, { useCallback, useState } from 'react'
import { navigate } from 'gatsby'
import SEO from 'components/seo'
import Wizard from 'components/Wizard'
import { CallToAction } from 'components/CallToAction'
import { IconSpinner } from '@posthog/icons'
import { useUser } from 'hooks/useUser'
import { useApp } from '../../../context/App'
import { useToast } from '../../../context/Toast'
import { useSyncExternalStore } from 'components/UI/utils'
import {
    consumeDiscordLinkReturnPath,
    readDiscordLinkStatus,
    readServerDiscordLinkStatus,
    startDiscordLink,
    subscribeDiscordLinkCallback,
} from 'lib/discordOAuth'

export default function ConnectDiscord(): JSX.Element {
    const { user, isValidating, getJwt, linkDiscord } = useUser()
    const { openSignIn } = useApp()
    const { addToast } = useToast()
    const [startError, setStartError] = useState<string | null>(null)
    const [isStarting, setIsStarting] = useState(false)

    const linkDiscordAndReturn = useCallback(
        async (callback: { code: string; state: string }) => {
            const result = await linkDiscord(callback)
            if ('error' in result) return result
            addToast({ title: 'Discord connected', description: 'Your Discord account is now on your profile.' })
            const returnPath = consumeDiscordLinkReturnPath()
            if (returnPath) navigate(returnPath, { replace: true })
            return result
        },
        [linkDiscord, addToast]
    )

    const subscribe = useCallback(
        (onChange: () => void) => subscribeDiscordLinkCallback(onChange, linkDiscordAndReturn),
        [linkDiscordAndReturn]
    )
    const linkStatus = useSyncExternalStore(subscribe, readDiscordLinkStatus, readServerDiscordLinkStatus)

    const handleConnect = async () => {
        setIsStarting(true)
        setStartError(null)
        const failure = await startDiscordLink(await getJwt())
        if (!failure) return
        setIsStarting(false)
        setStartError(failure.error)
    }

    const isDiscordLinked = !!user?.profile?.discordId
    const errorMessage = startError || (linkStatus.phase === 'error' ? linkStatus.message : null)

    if (linkStatus.phase === 'linking' || isValidating) {
        return (
            <ConnectDiscordLayout>
                <div className="flex items-center gap-2">
                    <IconSpinner className="size-5 animate-spin flex-shrink-0" />
                    <p className="text-sm m-0">
                        {isValidating ? 'Checking your account…' : 'Connecting your Discord account…'}
                    </p>
                </div>
            </ConnectDiscordLayout>
        )
    }

    if (!user) {
        return (
            <ConnectDiscordLayout
                action={
                    <CallToAction type="primary" size="sm" onClick={() => openSignIn()}>
                        Sign in
                    </CallToAction>
                }
            >
                <h3 className="text-base font-semibold leading-tight mb-2">Connect your Discord account</h3>
                <p className="text-sm m-0">Sign in to posthog.com first, then connect Discord.</p>
                {errorMessage && (
                    <p className="text-sm text-red dark:text-yellow font-semibold mt-2 mb-0">{errorMessage}</p>
                )}
            </ConnectDiscordLayout>
        )
    }

    if (isDiscordLinked) {
        return (
            <ConnectDiscordLayout
                action={
                    <CallToAction type="primary" size="sm" to={`/community/profiles/${user.profile.id}`}>
                        View profile
                    </CallToAction>
                }
            >
                <h3 className="text-base font-semibold leading-tight mb-2">Discord connected</h3>
                <p className="text-sm m-0">Your Discord account is linked to your community profile.</p>
            </ConnectDiscordLayout>
        )
    }

    return (
        <ConnectDiscordLayout
            action={
                <CallToAction type="primary" size="sm" onClick={handleConnect} disabled={isStarting}>
                    Connect Discord
                </CallToAction>
            }
        >
            <h3 className="text-base font-semibold leading-tight mb-2">Connect your Discord account</h3>
            <p className="text-sm m-0">
                Discord will ask you to approve. We only read your Discord user id and show it on your profile.
            </p>
            {errorMessage && (
                <p className="text-sm text-red dark:text-yellow font-semibold mt-2 mb-0">{errorMessage}</p>
            )}
        </ConnectDiscordLayout>
    )
}

function ConnectDiscordLayout({
    action,
    children,
}: {
    action?: React.ReactNode
    children: React.ReactNode
}): JSX.Element {
    return (
        <>
            <SEO title="Connect Discord" noindex />
            <Wizard rightNavigation={action}>
                <div className="bg-accent px-6 py-5 flex-1">
                    <div data-scheme="primary">{children}</div>
                </div>
            </Wizard>
        </>
    )
}
