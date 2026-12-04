import React, { useEffect, useRef, useState } from 'react'
import { CallToAction } from 'components/CallToAction'
import { Logo } from '@posthog/brand/logo'
import usePostHog from 'hooks/usePostHog'
import { startPostHogOAuth } from 'lib/posthogOAuth'
import { SQUEAK_HOST } from 'lib/strapi'
import { checkStrapiAvailability, STRAPI_UNAVAILABLE_MESSAGE } from 'lib/strapiAuth'

interface PostHogButtonProps {
    label?: string
    className?: string
    onError?: (message: string | null) => void
}

// Kicks off the PostHog OAuth flow with a full-page redirect to Strapi, which
// builds the PKCE state and forwards the browser to oauth.posthog.com. Checks
// Strapi reachability first so an outage keeps users on posthog.com.
const PostHogButton: React.FC<PostHogButtonProps> = ({
    label = 'Sign in with PostHog',
    className = '',
    onError,
}) => {
    const posthog = usePostHog()
    const [checking, setChecking] = useState(false)
    const [strapiDown, setStrapiDown] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const inFlight = useRef(false)
    const mountLogged = useRef(false)

    useEffect(() => {
        const controller = new AbortController()
        checkStrapiAvailability(SQUEAK_HOST, { signal: controller.signal }).then((availability) => {
            if (controller.signal.aborted) return
            if (!availability.available) {
                setStrapiDown(true)
                setErrorMessage(STRAPI_UNAVAILABLE_MESSAGE)
                onError?.(STRAPI_UNAVAILABLE_MESSAGE)
                if (!mountLogged.current) {
                    mountLogged.current = true
                    posthog?.capture('squeak error', {
                        source: 'PostHogButton.mount',
                        provider: 'posthog',
                        fallback: true,
                        strapi_unavailable: true,
                        reason: availability.reason,
                        status: availability.status,
                        error: STRAPI_UNAVAILABLE_MESSAGE,
                    })
                }
            }
        })
        return () => controller.abort()
    }, [])

    const handleClick = async () => {
        if (inFlight.current) return
        inFlight.current = true
        setChecking(true)
        onError?.(null)

        try {
            const result = await startPostHogOAuth({
                posthog,
                onUnavailable: (message) => {
                    setStrapiDown(true)
                    setErrorMessage(message)
                    onError?.(message)
                },
            })
            if (result.ok) {
                setStrapiDown(false)
                setErrorMessage(null)
            }
        } finally {
            inFlight.current = false
            setChecking(false)
        }
    }

    return (
        <div>
            <CallToAction
                type="secondary"
                size="sm"
                width="full"
                disabled={checking}
                className={`${className} ${strapiDown ? 'opacity-70' : ''}`.trim()}
                onClick={handleClick}
            >
                <span className="flex items-center justify-center gap-2">
                    <Logo layout="logomark" className="h-4 w-auto dark:hidden" />
                    <Logo layout="logomark" variant="mono" color="white" className="hidden h-4 w-auto dark:block" />
                    {checking ? 'Checking availability…' : label}
                </span>
            </CallToAction>
            {errorMessage && (
                <p role="status" className="text-xs text-red dark:text-yellow font-semibold mt-1.5 mb-2">
                    {errorMessage}
                </p>
            )}
        </div>
    )
}

export default PostHogButton
