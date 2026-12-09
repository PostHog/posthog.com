import React, { useCallback, useState } from 'react'
import { navigate } from 'gatsby'
import SEO from 'components/seo'
import Wizard from 'components/Wizard'
import { CallToAction } from 'components/CallToAction'
import { IconCheckCircle, IconLock, IconSpinner } from '@posthog/icons'
import HandClaspHog from 'hoggies/hand-clasp.png'
import SuccessHog from 'hoggies/success.png'
import ErrorHog from 'hoggies/error.png'
import { IconDiscord } from 'components/OSIcons/Icons'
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
        async (callback: { code: string; state: string; nonce: string }) => {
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
                <div className="bg-accent px-6 py-5 flex-1">
                    <div data-scheme="primary" className="flex items-center gap-2">
                        <IconSpinner className="size-5 animate-spin flex-shrink-0" />
                        <p className="text-sm m-0">
                            {isValidating ? 'Checking your account…' : 'Connecting your Discord account…'}
                        </p>
                    </div>
                </div>
            </ConnectDiscordLayout>
        )
    }

    if (isDiscordLinked && user) {
        return (
            <ConnectDiscordLayout
                leftNavigation={
                    <CallToAction type="secondary" size="sm" to="https://discord.gg/posthog" externalNoIcon>
                        Open Discord
                    </CallToAction>
                }
                rightNavigation={
                    <CallToAction type="primary" size="sm" to={`/community/profiles/${user.profile.id}`}>
                        View profile
                    </CallToAction>
                }
            >
                <HogPanel image={SuccessHog}>
                    <h3 className="text-base font-semibold leading-tight mb-2">Discord connected</h3>
                    <p className="text-sm m-0">
                        Your Discord account is linked to your community profile. Find it under Connected accounts.
                    </p>
                </HogPanel>
            </ConnectDiscordLayout>
        )
    }

    if (errorMessage) {
        return (
            <ConnectDiscordLayout
                rightNavigation={
                    <div className="flex items-center gap-2">
                        {isStarting && (
                            <span className="flex items-center gap-1.5 text-xs text-muted">
                                <IconSpinner className="size-3.5 animate-spin" />
                                Opening Discord…
                            </span>
                        )}
                        <CallToAction
                            type="primary"
                            size="sm"
                            onClick={user ? handleConnect : () => openSignIn()}
                            disabled={isStarting}
                        >
                            Try again
                        </CallToAction>
                    </div>
                }
            >
                <HogPanel image={ErrorHog}>
                    <h3 className="text-base font-semibold leading-tight mb-2">Couldn&apos;t connect Discord</h3>
                    <p className="text-sm text-red dark:text-yellow font-semibold mb-0">{errorMessage}</p>
                </HogPanel>
            </ConnectDiscordLayout>
        )
    }

    return (
        <ConnectDiscordLayout>
            <HogPanel image={HandClaspHog}>
                <h3 className="text-base font-semibold leading-tight mb-2">Connect your Discord account</h3>
                <p className="text-sm mt-0 mb-3">
                    Link Discord to your community profile, so the community knows who you are in both places.
                </p>
                <ConnectButton isSignedIn={!!user} isStarting={isStarting} onConnect={handleConnect} />
                <SharedDataList />
            </HogPanel>
        </ConnectDiscordLayout>
    )
}

function ConnectButton({
    isSignedIn,
    isStarting,
    onConnect,
}: {
    isSignedIn: boolean
    isStarting: boolean
    onConnect: () => void
}): JSX.Element {
    const { openSignIn } = useApp()
    if (!isSignedIn) {
        return (
            <>
                <CallToAction type="primary" size="sm" width="full" onClick={() => openSignIn()}>
                    Sign in to connect
                </CallToAction>
                <p className="text-xs text-muted mt-2 mb-0">You need a posthog.com community account first.</p>
            </>
        )
    }
    return (
        <>
            <CallToAction type="secondary" size="sm" width="full" onClick={onConnect} disabled={isStarting}>
                <span className="flex items-center justify-center gap-2">
                    <IconDiscord className="size-4 text-[#5865F2]" />
                    Continue with Discord
                </span>
            </CallToAction>
            {isStarting && (
                <p className="flex items-center gap-1.5 text-xs text-muted mt-2 mb-0">
                    <IconSpinner className="size-3.5 animate-spin" />
                    Opening Discord…
                </p>
            )}
        </>
    )
}

function SharedDataList(): JSX.Element {
    return (
        <ul className="list-none m-0 mt-4 p-0 text-xs space-y-1.5 border-t border-primary pt-3">
            <li className="flex items-center gap-2">
                <IconCheckCircle className="size-4 text-green flex-shrink-0" />
                We save your Discord user ID and show it on your profile
            </li>
            <li className="flex items-center gap-2">
                <IconLock className="size-4 text-muted flex-shrink-0" />
                We never see your messages, servers, or email
            </li>
        </ul>
    )
}

function HogPanel({ image, children }: { image: string; children: React.ReactNode }): JSX.Element {
    return (
        <div className="bg-accent flex gap-6 px-8 py-6 flex-1 pt-10">
            <div className="max-w-20">
                <img src={image} alt="" className="w-20" />
            </div>
            <div data-scheme="primary" className="flex-1">
                {children}
            </div>
        </div>
    )
}

function ConnectDiscordLayout({
    leftNavigation,
    rightNavigation,
    children,
}: {
    leftNavigation?: React.ReactNode
    rightNavigation?: React.ReactNode
    children: React.ReactNode
}): JSX.Element {
    return (
        <div className="size-full">
            <SEO title="Connect Discord" noindex />
            <Wizard leftNavigation={leftNavigation} rightNavigation={rightNavigation}>
                {children}
            </Wizard>
        </div>
    )
}
